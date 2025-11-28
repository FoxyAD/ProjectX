/**
 * Comment Entity
 * Simplified for rapid implementation
 */

export class Comment {
  id: string;
  videoId: string;
  userId: string;
  content: string;
  parentId?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    videoId: string,
    userId: string,
    content: string,
    parentId?: string,
  ) {
    this.id = id;
    this.videoId = videoId;
    this.userId = userId;
    this.content = content;
    this.parentId = parentId;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}
