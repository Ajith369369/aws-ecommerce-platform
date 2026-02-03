import { redisClient } from "../../src/config/redis";
import { User } from "../../src/models/User";
import { login, register } from "../../src/services/authService";

// Mock dependencies
jest.mock("../../src/models/User");
jest.mock("../../src/config/redis");

describe("AuthService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("register", () => {
    it("should register a new user successfully", async () => {
      const mockUser = {
        _id: "123",
        email: "test@example.com",
        name: "Test User",
        role: "user",
        toJSON: jest.fn().mockReturnValue({
          id: "123",
          email: "test@example.com",
          name: "Test User",
          role: "user",
        }),
      };

      (User.findOne as jest.Mock).mockResolvedValue(null);
      (User.prototype.save as jest.Mock) = jest.fn().mockResolvedValue(mockUser);

      const result = await register({
        email: "test@example.com",
        password: "Test1234!",
        name: "Test User",
      });

      expect(result.user.email).toBe("test@example.com");
      expect(result.user.name).toBe("Test User");
    });

    it("should throw error if user already exists", async () => {
      (User.findOne as jest.Mock).mockResolvedValue({ email: "test@example.com" });

      await expect(
        register({
          email: "test@example.com",
          password: "Test1234!",
        })
      ).rejects.toThrow("User with this email already exists");
    });
  });

  describe("login", () => {
    it("should login user successfully", async () => {
      const mockUser = {
        _id: "123",
        email: "test@example.com",
        role: "user",
        comparePassword: jest.fn().mockResolvedValue(true),
        toJSON: jest.fn().mockReturnValue({
          id: "123",
          email: "test@example.com",
          role: "user",
        }),
      };

      (User.findOne as jest.Mock).mockResolvedValue(mockUser);
      (redisClient.setEx as jest.Mock) = jest.fn().mockResolvedValue(undefined);

      const result = await login({
        email: "test@example.com",
        password: "Test1234!",
      });

      expect(result.user.email).toBe("test@example.com");
      expect(result.accessToken).toBeDefined();
    });

    it("should throw error for invalid credentials", async () => {
      (User.findOne as jest.Mock).mockResolvedValue(null);

      await expect(
        login({
          email: "test@example.com",
          password: "WrongPassword",
        })
      ).rejects.toThrow("Invalid email or password");
    });
  });
});
