import { CognitoUserPool } from "amazon-cognito-identity-js";

const UserPool = new CognitoUserPool({
  ClientId: "1roq7cjet8glsv0k6edegoqntc",
  UserPoolId: "ap-southeast-1_AHePDuTQX",
});

export default UserPool;
