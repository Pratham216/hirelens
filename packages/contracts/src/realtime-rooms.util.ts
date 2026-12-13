export function userRoom(userId: string): string {
  return `user:${userId}`;
}

export function jobRoom(jobId: string): string {
  return `job:${jobId}`;
}

export function taskRoom(taskId: string): string {
  return `task:${taskId}`;
}

export function conversationRoom(conversationId: string): string {
  return `conversation:${conversationId}`;
}

export function familyRoom(familyId: string): string {
  return `family:${familyId}`;
}
