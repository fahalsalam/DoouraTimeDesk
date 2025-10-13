import { TimeSession, TimeSessionEntity } from '../entities/TimeSession';
import { User, UserEntity } from '../entities/User';

export class TimeTrackingService {
  static canStartSession(user: User): boolean {
    const userEntity = new UserEntity(user);
    return userEntity.isActive();
  }

  static canEndSession(session: TimeSession): boolean {
    const sessionEntity = new TimeSessionEntity(session);
    return sessionEntity.isActive();
  }

  static calculateSessionDuration(session: TimeSession): number {
    const sessionEntity = new TimeSessionEntity(session);
    return sessionEntity.getDuration();
  }

  static isSessionActive(session: TimeSession): boolean {
    const sessionEntity = new TimeSessionEntity(session);
    return sessionEntity.isActive();
  }

  static formatDuration(milliseconds: number): string {
    const hours = Math.floor(milliseconds / (1000 * 60 * 60));
    const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  }

  static getSessionStatus(session: TimeSession): string {
    const sessionEntity = new TimeSessionEntity(session);
    
    if (sessionEntity.isActive()) return 'Active';
    if (sessionEntity.isPaused()) return 'Paused';
    if (sessionEntity.isCompleted()) return 'Completed';
    
    return 'Unknown';
  }
}
