# submit from the command line
BASE_URL=https://xray.cloud.getxray.app
token=$(curl -H "Content-Type: application/json" -X POST --data @"cloud_auth.json" "$BASE_URL/api/v2/authenticate"| tr -d '"')
#curl -H "Content-Type: application/xml" -X POST -H "Authorization: Bearer $token"  --data @"reports/TEST-junit-jupiter.xml" "$BASE_URL/api/v2/import/execution/junit?projectKey=COM&testPlanKey=COM-5"
curl -H "Content-Type: application/xml" -X POST -H "Authorization: Bearer $token"  --data @"xray-report.xml" "$BASE_URL/api/v2/import/execution/junit?projectKey=CALC&"

