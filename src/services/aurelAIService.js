/**
 * Aurel AI Service - Smart Scheduling with AI
 * This service integrates with Aurel AI for intelligent schedule generation
 */

import { affectationsApi } from '../utils/api';

class AurelAIService {
  constructor() {
    this.baseURL = '/api/aurel-ai';
  }

  /**
   * Generate smart schedule using Aurel AI
   * @param {Object} params - Scheduling parameters
   * @param {Array} params.classes - Array of classes
   * @param {Array} params.matieres - Array of subjects
   * @param {Array} params.salles - Array of rooms
   * @param {Array} params.professeurs - Array of teachers
   * @param {Object} params.constraints - Scheduling constraints
   * @returns {Promise<Object>} AI-generated schedule
   */
  async generateSmartSchedule(params) {
    try {
      console.log('🤖 Sending request to Aurel AI:', params);
      
      const response = await affectationsApi.post(`${this.baseURL}/generate-schedule`, {
        classes: params.classes,
        matieres: params.matieres,
        salles: params.salles,
        professeurs: params.professeurs,
        constraints: {
          // Time constraints
          workingDays: ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI'],
          timeSlots: [
            { start: '08:00', end: '10:00' },
            { start: '10:00', end: '12:00' },
            { start: '14:00', end: '16:00' },
            { start: '16:00', end: '18:00' }
          ],
          
          // Class constraints
          maxHoursPerDay: 6,
          maxHoursPerWeek: 30,
          minBreakBetweenClasses: 30, // minutes
          
          // Teacher constraints
          maxHoursPerTeacherPerDay: 8,
          avoidTeacherConflicts: true,
          
          // Room constraints
          preferRoomCapacity: true,
          avoidRoomConflicts: true,
          
          // Subject constraints
          preferMorningForTheoretical: true,
          preferAfternoonForPractical: true,
          
          // Custom constraints
          ...params.constraints
        }
      });

      console.log('✅ Aurel AI response:', response.data);
      return response.data;
      
    } catch (error) {
      console.error('❌ Aurel AI error:', error);
      throw new Error(`Aurel AI service error: ${error.message}`);
    }
  }

  /**
   * Get AI recommendations for schedule optimization
   * @param {Object} currentSchedule - Current schedule to optimize
   * @returns {Promise<Object>} AI recommendations
   */
  async getOptimizationRecommendations(currentSchedule) {
    try {
      const response = await affectationsApi.post(`${this.baseURL}/optimize-schedule`, {
        currentSchedule,
        optimizationGoals: [
          'minimize_conflicts',
          'balance_workload',
          'maximize_room_utilization',
          'improve_teacher_satisfaction'
        ]
      });

      return response.data;
    } catch (error) {
      console.error('❌ Aurel AI optimization error:', error);
      throw new Error(`Aurel AI optimization error: ${error.message}`);
    }
  }

  /**
   * Validate schedule using AI
   * @param {Object} schedule - Schedule to validate
   * @returns {Promise<Object>} Validation results
   */
  async validateSchedule(schedule) {
    try {
      const response = await affectationsApi.post(`${this.baseURL}/validate-schedule`, {
        schedule,
        validationRules: [
          'no_class_conflicts',
          'no_teacher_conflicts',
          'no_room_conflicts',
          'respect_capacity_limits',
          'respect_time_constraints'
        ]
      });

      return response.data;
    } catch (error) {
      console.error('❌ Aurel AI validation error:', error);
      throw new Error(`Aurel AI validation error: ${error.message}`);
    }
  }

  /**
   * Get AI insights about schedule quality
   * @param {Object} schedule - Schedule to analyze
   * @returns {Promise<Object>} AI insights
   */
  async getScheduleInsights(schedule) {
    try {
      const response = await affectationsApi.post(`${this.baseURL}/analyze-schedule`, {
        schedule,
        analysisTypes: [
          'workload_distribution',
          'resource_utilization',
          'conflict_analysis',
          'efficiency_metrics'
        ]
      });

      return response.data;
    } catch (error) {
      console.error('❌ Aurel AI analysis error:', error);
      throw new Error(`Aurel AI analysis error: ${error.message}`);
    }
  }
}

export const aurelAIService = new AurelAIService();
export default aurelAIService;
