# POST with Content-Type including charset
POST http://localhost:8080/v1/fragments
Content-Type: text/plain; charset=utf-8
[BasicAuth]
user1@email.com:password1
`Fragment with charset!`

HTTP/1.1 201
[Captures]
url: header "Location"

# GET the fragment and check Content-Type
GET {{url}}
[BasicAuth]
user1@email.com:password1

HTTP/1.1 200
Content-Type: text/plain; charset=utf-8
[Asserts]
body == "Fragment with charset!"