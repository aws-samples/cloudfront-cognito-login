var AWS = require('aws-sdk');
var cognitoidentityserviceprovider = new AWS.CognitoIdentityServiceProvider({ apiVersion: '2016-04-18' });

exports.handler = (event, context, callback) => {
  console.log('request:', JSON.stringify(event, undefined, 2));

  var premiumGroupName = process.env.premiumGroupName
  // Only trust the username from the verified Cognito token, never the request body.
  var claims = (event.requestContext && event.requestContext.authorizer && event.requestContext.authorizer.claims) || {}
  var username = claims['cognito:username'] || claims.username
  if (!username) {
    return callback(null, {
      statusCode: 401,
      headers: { 'Content-Type': 'text/plain' },
      body: 'Unauthorized.\n',
    });
  }
  var params = {
    GroupName: premiumGroupName,
    UserPoolId: process.env.cognitoUserPoolId,
    Username: username
  }

  console.log('Adding user ', username, " to premium group.")
  cognitoidentityserviceprovider.adminAddUserToGroup(params, function (err, data) {
    console.log(params);
    if (!err) { // Check if no errors were present. It will also succeed if user already exists in group.
      callback(null, {
        statusCode: 200,
        headers: { 'Content-Type': 'text/plain' },
        body: `Successfully added to premium, user: "${username}".\n`,
      });
    }
    else if (err.name == "UserNotFoundException") {
      callback(null, {
        statusCode: 400,
        headers: { 'Content-Type': 'text/plain' },
        body: `Does not exist, user: "${username}".\n`,
      });
    }

  });
};



