// Mock User Service - No backend required

export type User = {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
};

export async function getCurrentUser(): Promise<User> {
  await new Promise(resolve => setTimeout(resolve, 200));

  return {
    id: 1,
    username: 'operator1',
    email: 'operator1@sentinel.com',
    fullName: 'Demo Operator',
    role: 'operator',
  };
}
