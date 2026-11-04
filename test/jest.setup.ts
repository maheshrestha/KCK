jest.mock("@aws-sdk/client-cognito-identity-provider", () => {
  const actual = jest.requireActual(
    "@aws-sdk/client-cognito-identity-provider",
  );

  let subCounter = 0;

  return {
    ...actual,
    CognitoIdentityProviderClient: jest.fn().mockImplementation(() => ({
      send: jest.fn().mockImplementation(async () => ({
        User: {
          Attributes: [
            {
              Name: "sub",
              Value: `test-sub-${Date.now()}-${++subCounter}`,
            },
          ],
        },
      })),
    })),
    AdminCreateUserCommand: jest.fn().mockImplementation((input) => input),
    AdminDeleteUserCommand: jest.fn().mockImplementation((input) => input),
  };
});
