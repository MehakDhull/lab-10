# POST a JSON fragment
POST http://localhost:8080/v1/fragments
Content-Type: application/json
[BasicAuth]
user1@email.com:password1
`{"foo": "bar", "baz": 123}`

HTTP/1.1 201
[Captures]
url: header "Location"

# GET the fragment and check Content-Type and body
GET {{url}}
[BasicAuth]
user1@email.com:password1

HTTP/1.1 200
Content-Type: application/json
[Asserts]
jsonpath "$.foo" == "bar"
jsonpath "$.baz" == 123