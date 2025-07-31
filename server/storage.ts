import { type User, type InsertUser, type PirateSearch, type InsertPirateSearch } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createPirateSearch(search: InsertPirateSearch): Promise<PirateSearch>;
  getRecentPirateSearches(limit?: number): Promise<PirateSearch[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private pirateSearches: Map<string, PirateSearch>;

  constructor() {
    this.users = new Map();
    this.pirateSearches = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createPirateSearch(insertSearch: InsertPirateSearch): Promise<PirateSearch> {
    const id = randomUUID();
    const search: PirateSearch = { 
      ...insertSearch, 
      id, 
      searchedAt: new Date() 
    };
    this.pirateSearches.set(id, search);
    return search;
  }

  async getRecentPirateSearches(limit = 10): Promise<PirateSearch[]> {
    const searches = Array.from(this.pirateSearches.values())
      .sort((a, b) => (b.searchedAt?.getTime() || 0) - (a.searchedAt?.getTime() || 0))
      .slice(0, limit);
    return searches;
  }
}

export const storage = new MemStorage();
