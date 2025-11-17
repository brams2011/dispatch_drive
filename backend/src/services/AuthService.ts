import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User';
import { Driver } from '../entities/Driver';
import { AppError } from '../middleware/errorHandler';

export interface RegisterDTO {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: Partial<User>;
}

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);
  private driverRepository = AppDataSource.getRepository(Driver);

  async register(data: RegisterDTO): Promise<AuthTokens> {
    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: [{ email: data.email }, { phone: data.phone }]
    });

    if (existingUser) {
      throw new AppError('User already exists with this email or phone', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user
    const user = this.userRepository.create({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      password: hashedPassword,
      role: data.role
    });

    await this.userRepository.save(user);

    // If registering as driver, create driver profile
    if (data.role === 'driver') {
      const driver = this.driverRepository.create({
        userId: user.id,
        licenseNumber: '', // To be updated later
        licenseExpiryDate: new Date(),
        verificationStatus: 'pending',
        status: 'offline'
      });
      await this.driverRepository.save(driver);
    }

    // Generate tokens
    return this.generateTokens(user);
  }

  async login(data: LoginDTO): Promise<AuthTokens> {
    // Find user with password
    const user = await this.userRepository.findOne({
      where: { email: data.email },
      select: ['id', 'email', 'password', 'firstName', 'lastName', 'role', 'isActive']
    });

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 403);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    // Update last login
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    // Generate tokens
    return this.generateTokens(user);
  }

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
      if (!jwtRefreshSecret) {
        throw new AppError('JWT refresh secret not configured', 500);
      }

      const decoded = jwt.verify(refreshToken, jwtRefreshSecret) as { userId: string };

      const user = await this.userRepository.findOne({
        where: { id: decoded.userId }
      });

      if (!user || !user.isActive) {
        throw new AppError('Invalid refresh token', 401);
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }

  private generateTokens(user: User): AuthTokens {
    const jwtSecret = process.env.JWT_SECRET;
    const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;

    if (!jwtSecret || !jwtRefreshSecret) {
      throw new AppError('JWT secrets not configured', 500);
    }

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      jwtSecret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      jwtRefreshSecret,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        phone: user.phone,
        profilePhoto: user.profilePhoto,
        rating: user.rating
      }
    };
  }

  async getUserById(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['driver']
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async updateProfile(userId: string, data: Partial<User>): Promise<User> {
    const user = await this.getUserById(userId);

    // Update allowed fields
    const allowedFields = ['firstName', 'lastName', 'phone', 'profilePhoto'];
    allowedFields.forEach(field => {
      if (data[field as keyof User] !== undefined) {
        (user as any)[field] = data[field as keyof User];
      }
    });

    await this.userRepository.save(user);
    return user;
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: ['id', 'password']
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await this.userRepository.save(user);
  }
}
