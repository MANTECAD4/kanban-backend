import { Request, Response } from "express";
import { beforeEach, describe, expect, expectTypeOf, test, vi } from "vitest";
import { TokenProvider } from "../../../src/domain/services/token-generator.service";
import { AuthMiddlewares } from "../../../src/presentation/auth/middlewares";
import {
  AccessTokenPayload,
  LoginUserDto,
  RefreshTokenPayload,
  RegisterUserDto,
} from "../../../src/application/dtos";
import {
  CustomError,
  ErrorCodes,
} from "../../../src/domain/errors/custom-error";
import { JwtGenerator } from "../../../src/infraestructure/services/jwt-generator.service";
import {
  HasherService,
  RefreshTokenPersistencyService,
} from "../../../src/domain/services";
import { UserRepository } from "../../../src/domain/repositories";

describe("Auth Middlewares", () => {
  test("should have login data validation, register data validation & validate access token middlewares", () => {
    const authMiddlewares = new AuthMiddlewares({
      userRepository: {} as UserRepository,
      refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
      softHashService: {} as HasherService,
      tokenProvider: {} as TokenProvider,
    });
    expect(authMiddlewares).toHaveProperty("loginDataValidation");
    expect(authMiddlewares).toHaveProperty("registerDataValidation");
    expect(authMiddlewares).toHaveProperty("validateAccessToken");

    expectTypeOf(authMiddlewares.loginDataValidation).toBeFunction();
    expectTypeOf(authMiddlewares.registerDataValidation).toBeFunction();
    expectTypeOf(authMiddlewares.validateAccessToken).toBeFunction();
  });

  describe("Login Data Validation Middleware", () => {
    test("should store validated data into 'validatedBody' property inside Request", () => {
      const authMiddlewares = new AuthMiddlewares({
        userRepository: {} as UserRepository,
        refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
        softHashService: {} as HasherService,
        tokenProvider: {} as TokenProvider,
      });

      const mockBody: LoginUserDto = {
        email: "test@gmail.com",
        password: "test1234+",
      };

      const mockRequest = {
        body: mockBody,
      } as any;

      const mockNextFn = vi.fn();

      authMiddlewares.loginDataValidation(
        mockRequest,
        {} as Response,
        mockNextFn,
      );

      expect(mockNextFn).toHaveBeenCalled();
      expect(mockRequest).toHaveProperty("validatedBody");
      expect(mockRequest.validatedBody).toEqual({
        email: expect.any(String),
        password: expect.any(String),
      });
    });
    test(`should respond with a 'bad request' error if recieved data is invalid`, () => {
      const badRequestErrorSpy = vi.spyOn(CustomError, "badRequest");
      const handleErrorSpy = vi
        .spyOn(CustomError, "handleError")
        // @ts-expect-error
        .mockImplementation(() => {});
      const mockRequest = {
        body: {},
      } as Request;

      const mockReponse = {} as Response;

      const mockNextFn = vi.fn();

      const authMiddlewares = new AuthMiddlewares({
        userRepository: {} as UserRepository,
        refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
        softHashService: {} as HasherService,
        tokenProvider: {} as TokenProvider,
      });
      authMiddlewares.loginDataValidation(mockRequest, mockReponse, mockNextFn);

      expect(badRequestErrorSpy).toHaveBeenCalled();
      expect(handleErrorSpy).toHaveBeenCalledWith(
        expect.any(CustomError),
        mockRequest,
        mockReponse,
      );

      expect(mockNextFn).not.toHaveBeenCalled();
    });
  });

  describe("Register Data Validation Middleware", () => {
    test("should store validated data into 'validatedBody' property inside Request", () => {
      const authMiddlewares = new AuthMiddlewares({
        userRepository: {} as UserRepository,
        refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
        softHashService: {} as HasherService,
        tokenProvider: {} as TokenProvider,
      });

      const mockBody: RegisterUserDto = {
        name: "test user",
        email: "test@gmail.com",
        password: "test1234+",
      };

      const mockRequest = {
        body: mockBody,
      } as any;

      const mockNextFn = vi.fn();

      authMiddlewares.registerDataValidation(
        mockRequest,
        {} as Response,
        mockNextFn,
      );

      expect(mockNextFn).toHaveBeenCalled();
      expect(mockRequest).toHaveProperty("validatedBody");
      expect(mockRequest.validatedBody).toEqual(mockBody);
    });
    test(`should respond with a 'bad request' error if recieved data is invalid`, () => {
      const badRequestErrorSpy = vi.spyOn(CustomError, "badRequest");
      const handleErrorSpy = vi
        .spyOn(CustomError, "handleError")
        // @ts-expect-error
        .mockImplementation(() => {});
      const mockRequest = {
        body: {},
      } as Request;

      const mockReponse = {} as Response;

      const mockNextFn = vi.fn();

      const authMiddlewares = new AuthMiddlewares({
        userRepository: {} as UserRepository,
        refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
        softHashService: {} as HasherService,
        tokenProvider: {} as TokenProvider,
      });
      authMiddlewares.registerDataValidation(
        mockRequest,
        mockReponse,
        mockNextFn,
      );

      expect(badRequestErrorSpy).toHaveBeenCalled();
      expect(handleErrorSpy).toHaveBeenCalledWith(
        expect.any(CustomError),
        mockRequest,
        mockReponse,
      );

      expect(mockNextFn).not.toHaveBeenCalled();
    });
  });

  describe("Validation Access Token Middleware", () => {
    const accessTokenDuration = 15;
    const tokenSecret = "im-a-token-secret";
    const refreshTokenDuration = 15;

    const mockAccessTokenPayload: AccessTokenPayload = {
      sub: { id: 10 },
      type: "access",
    };

    const mockNextFn = vi.fn();
    const mockResponse = {} as Response;

    const unauthorizedErrorSpy = vi.spyOn(CustomError, "unauthorized");
    const handleErrorSpy = vi
      .spyOn(CustomError, "handleError")
      //@ts-expect-error
      .mockImplementation(() => {});

    beforeEach(() => {
      vi.useFakeTimers();
      vi.clearAllMocks();
    });
    describe("Positive cases", () => {
      test("'validateAccessToken' should extract authorization header and validate its content with given token provider & finally call next Fn", () => {
        const mockTokenProvider: TokenProvider = {
          generate: vi.fn(),
          validate: vi.fn().mockReturnValue(mockAccessTokenPayload),
        };
        const mockToken = "this-should-be-a-token";

        const mockRequest = {
          header: vi.fn().mockReturnValue(`Bearer ${mockToken}`),
        } as unknown as Request;

        const authMiddlewares = new AuthMiddlewares({
          userRepository: {} as UserRepository,
          tokenProvider: mockTokenProvider,
          refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
          softHashService: {} as HasherService,
        });

        authMiddlewares.validateAccessToken(
          mockRequest,
          {} as Response,
          mockNextFn,
        );

        expect(mockTokenProvider.validate).toHaveBeenCalledWith(mockToken);
        expect(mockNextFn).toHaveBeenCalled();
      });
    });
    describe("Negative cases", () => {
      test(`Validate Access token should respond with an error if 'authorization' header is not included`, () => {
        const authMiddlewares = new AuthMiddlewares({
          refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
          softHashService: {} as HasherService,
          tokenProvider: {} as TokenProvider,
        });

        const mockRequest = {
          header: vi.fn(),
        };

        authMiddlewares.validateAccessToken(
          //@ts-expect-error
          mockRequest,
          mockResponse,
          mockNextFn,
        );

        expect(unauthorizedErrorSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            message: "No token provided",
            code: ErrorCodes.UNAUTHORIZED,
          }),
        );

        expect(handleErrorSpy).toHaveBeenCalledWith(
          expect.any(CustomError),
          mockRequest,
          mockResponse,
        );

        expect(mockNextFn).not.toHaveBeenCalled();
      });

      test(`Validate access token should respond with an error if authorization header doens't start with 'Bearer ', like a Bearer token should do `, () => {
        const authMiddlewares = new AuthMiddlewares({
          refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
          softHashService: {} as HasherService,
          tokenProvider: {} as TokenProvider,
        });
        const mockRequest = {
          header: vi.fn().mockReturnValue("not-a-bearer-token"),
        } as unknown as Request;

        authMiddlewares.validateAccessToken(
          mockRequest,
          mockResponse as Response,
          mockNextFn,
        );

        expect(unauthorizedErrorSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            message: "Invalid token",
            code: ErrorCodes.INVALID_TOKEN,
          }),
        );

        expect(handleErrorSpy).toHaveBeenCalledWith(
          expect.any(CustomError),
          mockRequest,
          mockResponse,
        );

        expect(mockNextFn).not.toHaveBeenCalled();
      });

      test("Validate access should respond with an error if recieved token is invalid (corrupted, malformed)", () => {
        const jwtProvider = new JwtGenerator(tokenSecret);
        const authMiddlewares = new AuthMiddlewares({
          refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
          softHashService: {} as HasherService,
          tokenProvider: jwtProvider,
        });

        const invalidToken = "this-is-an-invalid-token";
        const mockRequest = {
          header: vi.fn().mockReturnValue(`Bearer ${invalidToken}`),
        } as unknown as Request;
        const mockResponse = {} as Response;

        authMiddlewares.validateAccessToken(
          mockRequest,
          mockResponse,
          mockNextFn,
        );

        expect(unauthorizedErrorSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            message: expect.any(String),
            code: ErrorCodes.INVALID_TOKEN,
          }),
        );
        expect(handleErrorSpy).toHaveBeenCalledWith(
          expect.any(CustomError),
          mockRequest,
          mockResponse,
        );
        expect(mockNextFn).not.toHaveBeenCalled();
      });

      test("Valuidate access token should respond with an error if an expired token is recieved", () => {
        const jwtProvider = new JwtGenerator(tokenSecret);
        const authMiddlewares = new AuthMiddlewares({
          refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
          softHashService: {} as HasherService,
          tokenProvider: jwtProvider,
        });

        const expiredAccessToken = jwtProvider.generate(
          mockAccessTokenPayload,
          accessTokenDuration,
        );

        const mockRequest = {
          header: vi.fn().mockReturnValue(`Bearer ${expiredAccessToken}`),
        } as unknown as Request;
        const mockResponse = {} as Response;
        vi.advanceTimersByTime(1000 * 60 * (accessTokenDuration + 1));

        authMiddlewares.validateAccessToken(
          mockRequest,
          mockResponse,
          mockNextFn,
        );

        expect(unauthorizedErrorSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            message: expect.stringMatching(/expired/i),
            code: ErrorCodes.INVALID_TOKEN,
          }),
        );
        expect(handleErrorSpy).toHaveBeenCalledWith(
          expect.any(CustomError),
          mockRequest,
          mockResponse,
        );
        expect(mockNextFn).not.toHaveBeenCalled();
      });

      test("Validate access token should throw an error if a valid token with wrong type is recieved", () => {
        const jwtProvider = new JwtGenerator("im-a-token-secret");
        const authMiddlewares = new AuthMiddlewares({
          refreshTokenPersistencyService: {} as RefreshTokenPersistencyService,
          softHashService: {} as HasherService,
          tokenProvider: jwtProvider,
        });
        const refreshTokenPayload: RefreshTokenPayload = {
          sub: { id: 1 },
          type: "refresh",
          jti: crypto.randomUUID(),
        };
        const refreshToken = jwtProvider.generate(
          refreshTokenPayload,
          refreshTokenDuration,
        );

        const mockRequest = {
          header: vi.fn().mockReturnValue(`Bearer ${refreshToken}`),
        } as unknown as Request;

        authMiddlewares.validateAccessToken(
          mockRequest,
          mockResponse,
          mockNextFn,
        );

        expect(unauthorizedErrorSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            message: "Invalid token payload",
            code: ErrorCodes.INVALID_TOKEN,
          }),
        );

        expect(handleErrorSpy).toHaveBeenCalledWith(
          expect.any(CustomError),
          mockRequest,
          mockResponse,
        );

        expect(mockNextFn).not.toHaveBeenCalled();
      });
    });
  });
});
