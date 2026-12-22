export type UserRole = 'patient' | 'doctor' | 'nurse' | 'staff' | 'admin' | 'super_admin' | 'sponsor';

export interface UserProfile {
  firstName: string;
  lastName: string;
  dateOfBirth?: string | null;
  gender?: string | null;
  address?: string | null;
  phoneNumber?: string;
  email?: string;
}

export interface User {
  userId: string;
  email: string;
  phoneNumber: string;
  userType: UserRole;
  accountStatus: 'active' | 'inactive' | 'suspended' | 'pending_verification';
  emailVerified: boolean | null;
  phoneVerified: boolean | null;
  createdAt: string;
  updatedAt: string;
  lastLogin: string | null;
  loginAttempts: number | null;
  accountLockedUntil: string | null;
  profile: UserProfile;
}

export interface CreateUserRequest {
  email: string;
  phoneNumber: string;
  password: string;
  userType: 'patient' | 'admin' | 'doctor' | 'nurse' | 'staff' | 'sponsor';
  firstName: string;
  lastName: string;
  accountStatus?: 'active' | 'suspended' | 'pending';
}

export interface UpdateUserProfileRequest {
  email?: string;
  phoneNumber?: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string | null;
  gender?: 'male' | 'female' | 'other' | null;
  address?: string | null;
}

export interface UpdateUserRoleRequest {
  userType: UserRole;
  medicalLicenseNumber?: string;
  specialty?: string;
}

export interface UpdateUserStatusRequest {
  accountStatus: 'active' | 'suspended';
  reason?: string;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  newUsersLastMonth: number;
  // Add other stats as needed
}
