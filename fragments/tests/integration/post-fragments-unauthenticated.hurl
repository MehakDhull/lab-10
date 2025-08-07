# POST without authentication
POST http://localhost:8080/v1/fragments
Content-Type: text/plain
`No auth should fail`

# We expect to get back an HTTP 401
HTTP/1.1 401