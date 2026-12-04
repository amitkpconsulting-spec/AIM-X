import { 
  AISMMControl, 
  ControlEvaluation, 
  StagedMaturityResult, 
  CategoryScore, 
  DomainScore, 
  RemediationGapItem, 
  CategoryCode,
  AISMMDomain,
  DeploymentType
} from '../types';
import { AISMM_CONTROLS, AISMM_CATEGORIES, AISMM_DOMAINS } from '../data/controlsCatalog';

export class ScoringService {
  /**
   * Filter controls based on deployment scope (e.g., 'All', 'Self-Hosted', 'PaaS', 'API/SaaS')
   */
  public static getApplicableControls(
    controls: AISMMControl[],
    deploymentScope: DeploymentType
  ): AISMMControl[] {
    if (deploymentScope === 'All') {
      return controls;
    }
    return controls.filter(c => 
      c.deploymentTypes.includes('All') || c.deploymentTypes.includes(deploymentScope)
    );
  }

  /**
   * Calculate Staged & Continuous Maturity Scores according to CMMI x AISMM guidelines
   * @param evaluations Map of controlId -> ControlEvaluation
   * @param targetLevel Target CMMI level (1-5, default 4)
   * @param deploymentScope Scope of deployment
   */
  public static calculateMaturity(
    evaluations: Record<string, ControlEvaluation>,
    targetLevel: number = 4,
    deploymentScope: DeploymentType = 'All'
  ): StagedMaturityResult {
    const applicableControls = this.getApplicableControls(AISMM_CONTROLS, deploymentScope);
    const totalControlsCount = applicableControls.length;

    let evaluatedCount = 0;
    applicableControls.forEach(control => {
      const evalItem = evaluations[control.id];
      if (evalItem && evalItem.status && evalItem.status !== 'not_applicable') {
        evaluatedCount++;
      }
    });

    // 1. Calculate per-category metrics and continuous scores
    const categoryScores: CategoryScore[] = AISMM_CATEGORIES.map(catMeta => {
      const catControls = applicableControls.filter(c => c.code === catMeta.code);
      
      let implementedCount = 0;
      let partialCount = 0;
      let notImplementedCount = 0;
      let naCount = 0;

      const levelBreakdown: Record<number, { total: number; implemented: number; partial: number; percentage: number }> = {
        2: { total: 0, implemented: 0, partial: 0, percentage: 0 },
        3: { total: 0, implemented: 0, partial: 0, percentage: 0 },
        4: { total: 0, implemented: 0, partial: 0, percentage: 0 },
        5: { total: 0, implemented: 0, partial: 0, percentage: 0 }
      };

      catControls.forEach(control => {
        const lvl = control.level;
        if (!levelBreakdown[lvl]) {
          levelBreakdown[lvl] = { total: 0, implemented: 0, partial: 0, percentage: 0 };
        }
        levelBreakdown[lvl].total++;

        const evalItem = evaluations[control.id];
        const status = evalItem?.status || 'not_implemented';

        if (status === 'implemented') {
          implementedCount++;
          levelBreakdown[lvl].implemented++;
        } else if (status === 'partially_implemented') {
          partialCount++;
          levelBreakdown[lvl].partial++;
        } else if (status === 'not_applicable') {
          naCount++;
          // For NA, decrease total in level breakdown to avoid unfair penalty
          levelBreakdown[lvl].total = Math.max(0, levelBreakdown[lvl].total - 1);
        } else {
          notImplementedCount++;
        }
      });

      // Calculate percentage for each level
      [2, 3, 4, 5].forEach(lvl => {
        const item = levelBreakdown[lvl];
        if (item.total > 0) {
          item.percentage = ((item.implemented + item.partial * 0.5) / item.total) * 100;
        } else {
          item.percentage = 100;
        }
      });

      // Calculate continuous score for category (scale 0.0 to 5.0)
      // Level 1 = baseline 1.0. For higher levels, score adds progressively:
      // Score = 1.0 + sum( (level - 1) weight * complianceRate )
      let weightedPoints = 0;
      let totalWeight = 0;
      catControls.forEach(control => {
        const evalItem = evaluations[control.id];
        const status = evalItem?.status || 'not_implemented';
        if (status === 'not_applicable') return;

        const weight = control.level;
        totalWeight += weight;

        if (status === 'implemented') {
          weightedPoints += weight;
        } else if (status === 'partially_implemented') {
          weightedPoints += weight * 0.5;
        }
      });

      const complianceRatio = totalWeight > 0 ? weightedPoints / totalWeight : 0;
      // Convert to 0.0 - 5.0 scale with 1.0 baseline
      const continuousScore = totalWeight > 0 ? Number((1.0 + (complianceRatio * 4.0)).toFixed(2)) : 1.0;

      // Staged level for this category (must satisfy >= 85% at L2, then L3, etc.)
      let catStagedLevel = 1;
      for (const lvl of [2, 3, 4, 5]) {
        const lvlData = levelBreakdown[lvl];
        if (lvlData.total > 0 && lvlData.percentage >= 85) {
          catStagedLevel = lvl;
        } else if (lvlData.total > 0 && lvlData.percentage < 85) {
          break; // strict stage gating: cannot jump to higher level if prior level is not passed
        }
      }

      return {
        code: catMeta.code,
        name: catMeta.name,
        domain: catMeta.domain,
        score: continuousScore,
        targetScore: targetLevel,
        stagedLevel: catStagedLevel,
        implementedCount,
        partialCount,
        notImplementedCount,
        naCount,
        totalApplicable: catControls.length - naCount,
        levelBreakdown
      };
    });

    // 2. Calculate Domain Scores
    const domainScores: DomainScore[] = AISMM_DOMAINS.map(domainMeta => {
      const domCategories = categoryScores.filter(c => c.domain === domainMeta.id);
      const avgScore = domCategories.length > 0
        ? Number((domCategories.reduce((sum, c) => sum + c.score, 0) / domCategories.length).toFixed(2))
        : 1.0;

      return {
        domain: domainMeta.id,
        score: avgScore,
        targetScore: targetLevel,
        categories: domCategories
      };
    });

    // 3. Overall Enterprise Staged Maturity Level (Strict CMMI Stage Gating with 85% threshold)
    const levelPassStatus: Record<number, {
      level: number;
      requiredRate: number;
      achievedRate: number;
      passed: boolean;
      totalControls: number;
      satisfiedControls: number;
    }> = {
      2: { level: 2, requiredRate: 0.85, achievedRate: 0, passed: false, totalControls: 0, satisfiedControls: 0 },
      3: { level: 3, requiredRate: 0.85, achievedRate: 0, passed: false, totalControls: 0, satisfiedControls: 0 },
      4: { level: 4, requiredRate: 0.85, achievedRate: 0, passed: false, totalControls: 0, satisfiedControls: 0 },
      5: { level: 5, requiredRate: 0.85, achievedRate: 0, passed: false, totalControls: 0, satisfiedControls: 0 }
    };

    applicableControls.forEach(control => {
      const lvl = control.level;
      if (!levelPassStatus[lvl]) return;

      const evalItem = evaluations[control.id];
      const status = evalItem?.status || 'not_implemented';

      if (status === 'not_applicable') return; // skip N/A

      levelPassStatus[lvl].totalControls++;
      if (status === 'implemented') {
        levelPassStatus[lvl].satisfiedControls += 1;
      } else if (status === 'partially_implemented') {
        levelPassStatus[lvl].satisfiedControls += 0.5;
      }
    });

    let overallAchievedLevel = 1;
    for (const lvl of [2, 3, 4, 5]) {
      const lvlData = levelPassStatus[lvl];
      if (lvlData.totalControls > 0) {
        lvlData.achievedRate = Number((lvlData.satisfiedControls / lvlData.totalControls).toFixed(3));
        lvlData.passed = lvlData.achievedRate >= lvlData.requiredRate;
      } else {
        lvlData.achievedRate = 1.0;
        lvlData.passed = true;
      }

      if (lvlData.passed) {
        overallAchievedLevel = lvl;
      } else {
        // Stage gating break: Cannot achieve Level 3 if Level 2 is unpassed
        break;
      }
    }

    // Continuous score across entire enterprise
    const overallContinuousScore = Number(
      (categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length).toFixed(2)
    );

    return {
      overallAchievedLevel,
      overallTargetLevel: targetLevel,
      levelPassStatus,
      continuousScore: overallContinuousScore,
      domainScores,
      categoryScores,
      totalEvaluated: evaluatedCount,
      totalControls: totalControlsCount,
      completionPercentage: totalControlsCount > 0 ? Math.round((evaluatedCount / totalControlsCount) * 100) : 0
    };
  }

  /**
   * Generate Target vs Actual Gap Analysis & Prioritized SMART Remediation Roadmap
   */
  public static generateGapAnalysis(
    evaluations: Record<string, ControlEvaluation>,
    targetLevel: number = 4,
    deploymentScope: DeploymentType = 'All'
  ): RemediationGapItem[] {
    const applicableControls = this.getApplicableControls(AISMM_CONTROLS, deploymentScope);
    const gaps: RemediationGapItem[] = [];

    applicableControls.forEach(control => {
      // Only controls up to target level are required for closing the target gap
      if (control.level > targetLevel) return;

      const evalItem = evaluations[control.id];
      const status = evalItem?.status || 'not_implemented';

      if (status === 'implemented' || status === 'not_applicable') {
        return; // No gap
      }

      // Determine severity based on level and status
      let gapSeverity: 'Critical' | 'High' | 'Medium' | 'Low' = 'Medium';
      if (control.level === 2) {
        gapSeverity = status === 'not_implemented' ? 'Critical' : 'High';
      } else if (control.level === 3) {
        gapSeverity = status === 'not_implemented' ? 'High' : 'Medium';
      } else if (control.level === 4) {
        gapSeverity = status === 'not_implemented' ? 'Medium' : 'Low';
      } else {
        gapSeverity = 'Low';
      }

      gaps.push({
        control,
        currentStatus: status,
        targetLevel,
        gapSeverity,
        smartRemediation: control.smartGuidance,
        domain: control.domain,
        category: control.category
      });
    });

    // Sort gaps by severity (Critical -> High -> Medium -> Low), then by level
    const severityWeight: Record<string, number> = {
      Critical: 4,
      High: 3,
      Medium: 2,
      Low: 1
    };

    return gaps.sort((a, b) => {
      const weightDiff = severityWeight[b.gapSeverity] - severityWeight[a.gapSeverity];
      if (weightDiff !== 0) return weightDiff;
      return a.control.level - b.control.level;
    });
  }
}
