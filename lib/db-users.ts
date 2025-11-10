import fs from 'fs/promises';
import path from 'path';
import { hashPassword } from './auth';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

export interface User {
  id: string;
  email: string;
  password: string; // hashed
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

async function readUsersInternal(): Promise<User[]> {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Export for server-side use (leaderboards, admin, etc.)
export async function readUsers(): Promise<User[]> {
  return readUsersInternal();
}

// Get all users with sanitized data (no passwords)
export async function getAllUsers(): Promise<UserResponse[]> {
  const users = await readUsersInternal();
  return users.map(sanitizeUser);
}

async function writeUsers(users: User[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}

export async function createUser(email: string, password: string, name: string): Promise<UserResponse> {
  const users = await readUsersInternal();
  
  // Check if user already exists
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('User already exists');
  }
  
  const hashedPassword = await hashPassword(password);
  const user: User = {
    id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    email: email.toLowerCase(),
    password: hashedPassword,
    name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  users.push(user);
  await writeUsers(users);
  
  return sanitizeUser(user);
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const users = await readUsersInternal();
  return users.find(u => u.email === email) || null;
}

export async function getUserById(id: string): Promise<User | null> {
  const users = await readUsersInternal();
  return users.find(u => u.id === id) || null;
}

export async function updateUser(id: string, updates: Partial<Pick<User, 'name' | 'email'>>): Promise<UserResponse | null> {
  const users = await readUsersInternal();
  const index = users.findIndex(u => u.id === id);
  
  if (index === -1) {
    return null;
  }
  
  users[index] = {
    ...users[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  await writeUsers(users);
  return sanitizeUser(users[index]);
}

export function sanitizeUser(user: User): UserResponse {
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
}
