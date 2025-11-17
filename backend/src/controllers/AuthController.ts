import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { AuthService } from '../services/AuthService';
import { asyncHandler } from '../middleware/errorHandler';

export class AuthController {
  private authService = new AuthService();

  register = asyncHandler(async (req: AuthRequest, res: Response) => {
    const tokens = await this.authService.register(req.body);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: tokens
    });
  });

  login = asyncHandler(async (req: AuthRequest, res: Response) => {
    const tokens = await this.authService.login(req.body);

    res.json({
      success: true,
      message: 'Login successful',
      data: tokens
    });
  });

  refreshToken = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { refreshToken } = req.body;
    const tokens = await this.authService.refreshToken(refreshToken);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: tokens
    });
  });

  getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await this.authService.getUserById(req.userId!);

    res.json({
      success: true,
      data: user
    });
  });

  updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await this.authService.updateProfile(req.userId!, req.body);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  });

  changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { oldPassword, newPassword } = req.body;
    await this.authService.changePassword(req.userId!, oldPassword, newPassword);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  });
}
