# tests/integration/lab-9-s3.hurl
# Integration test for S3 functionality

# 1. POST a new text fragment as an authorized user
POST http://localhost:8080/v1/fragments
Content-Type: text/plain
Authorization: Basic dXNlcjE6cGFzc3dvcmQx
`Hello S3!`

# 2. Confirm that the server returns a 201 and capture the Location header
HTTP 201
[Captures]
url: header "Location"

# 3. GET the fragment using the captured url
GET {{url}}
Authorization: Basic dXNlcjE6cGFzc3dvcmQx

# 4. Confirm the response
HTTP 200
Content-Type: text/plain
`Hello S3!`

# 5. DELETE the fragment using the url
DELETE {{url}}
Authorization: Basic dXNlcjE6cGFzc3dvcmQx

# 6. Confirm deletion returns 200
HTTP 200

# 7. Try to GET the fragment again
GET {{url}}
Authorization: Basic dXNlcjE6cGFzc3dvcmQx

# 8. Confirm fragment is deleted (404)
HTTP 404
