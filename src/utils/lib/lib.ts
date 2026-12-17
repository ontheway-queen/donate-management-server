import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';

class Lib {
  public static async hashValue(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  public static async compareHashValue(
    plain: string,
    hashed: string,
  ): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  public static createToken(
    payload: object,
    secret: string,
    expiresIn: SignOptions['expiresIn'],
  ): string {
    return jwt.sign(payload, secret, { expiresIn });
  }

  public static verifyToken<T = any>(token: string, secret: string): T | null {
    try {
      return jwt.verify(token, secret) as T;
    } catch {
      return null;
    }
  }

  public static generateOTP(length: number = 6): string {
    const digits = '0123456789';
    let otp = '';
    for (let i = 0; i < length; i++) {
      otp += digits[Math.floor(Math.random() * 10)];
    }
    return otp;
  }

  public static generateUsername(full_name: string): string {
    const newName = full_name.split(' ').join('');
    return newName.toLowerCase();
  }
}

export default Lib;
