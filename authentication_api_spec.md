Authentication API Specification

1.  POST /api/auth/login

    - Description: Login user dan generate access token + refresh token


        Flow:
            Validasi username & password
            Generate access token (expire 1 jam)
            Generate refresh token (expire 7 hari)
            Save refresh token ke database
            Return both tokens
            Request Body: - username: string - password: string

        Returns: - accessToken: JWT access token - refreshToken: JWT refresh token

        Raises: 401: Username atau password salah 500: Internal server error

        Ex Request:
        curl -X 'POST' \
        'https://predictive-maintenance-api-165078165032.us-central1.run.app/api/auth/login' \
        -H 'accept: application/json' \
        -H 'Content-Type: application/json' \
        -d '{
        "username": "injil",
        "password": "password123"
        }'

        Ex Response:
        {
            "status": "success",
            "message": "Authentication berhasil",
            "data": {
                "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJpbmppbCIsImV4cCI6MTc2NDg4MDA4NywidHlwZSI6ImFjY2VzcyJ9.EGnYtoBD4loIdB_t2qp_54v0sp0BZQ1QzMEHBntSKgM",
                "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJpbmppbCIsImV4cCI6MTc2NTQ4MTI4NywidHlwZSI6InJlZnJlc2gifQ.YYs1Fv6W6uo8Ni4LbcCicR4fEkqk0RuYpBmq3k3KXhQ"
            }
        }

2. POST /api/auth/register

    - Description: Register user baru

    Request Body: - username: string (3-50 chars) - password: string (6-100 chars) - full_name: string (optional) - email: string (optional) - role: "operator" atau "admin" (default: operator)

    Returns: - user data yang baru dibuat

    Raises: 400: Username sudah digunakan 500: Internal server error


    Ex Req: 
    curl -X 'POST' \
    'https://predictive-maintenance-api-165078165032.us-central1.run.app/api/auth/register' \
    -H 'accept: application/json' \
    -H 'Content-Type: application/json' \
    -d '{
    "username": "injil",
    "password": "password123",
    "full_name": "injil karepowan",
    "email": "injil@gmail.com",
    "role": "operator"
    }'

    Ex Res:
    {
        "status": "success",
        "message": "User berhasil didaftarkan",
        "data": {
            "id": 4,
            "username": "injil",
            "full_name": "injil karepowan",
            "role": "operator",
            "email": "injil@gmail.com",
            "created_at": "2025-12-04T19:05:04.393931"
        }
    }

3. PUT /api/auth/refresh-token

    - Description: Refresh access token menggunakan refresh token

    Request Body: - refreshToken: string

    Returns: - new accessToken: JWT access token - new refreshToken: JWT refresh token

    Raises: 401: Refresh token tidak valid atau expired 500: Internal server error

4. DELETE/api/auth/token
    - Description: Logout user dengan menghapus refresh token dari database

    Request Body: - refreshToken: string

    Returns: - message: konfirmasi logout

    Raises: 400: Refresh token tidak ditemukan 