jest.mock("@aws-sdk/client-cognito-identity-provider", () => {
  const actual = jest.requireActual(
    "@aws-sdk/client-cognito-identity-provider",
  );

  return {
    ...actual,
    CognitoIdentityProviderClient: jest.fn().mockImplementation(() => ({
      send: jest.fn().mockResolvedValue({
        User: {
          Attributes: [
            { Name: "sub", Value: "00000000-0000-0000-0000-000000000000" },
          ],
        },
      }),
    })),
    AdminCreateUserCommand: jest.fn().mockImplementation((input) => input),
    AdminDeleteUserCommand: jest.fn().mockImplementation((input) => input),
  };
});
