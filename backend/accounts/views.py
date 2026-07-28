from django.contrib.auth import authenticate

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .serializers import RegisterSerializer


# ==============================
# REGISTER
# ==============================

class RegisterView(APIView):

    def post(self, request):

        serializer = RegisterSerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "message": "Registration successful"
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# ==============================
# LOGIN
# ==============================

class LoginView(APIView):

    def post(self, request):

        username = request.data.get(
            "username"
        )

        password = request.data.get(
            "password"
        )


        # Check empty fields

        if not username or not password:

            return Response(
                {
                    "message":
                    "Username and password are required"
                },
                status=status.HTTP_400_BAD_REQUEST
            )


        # Authenticate user

        user = authenticate(
            username=username,
            password=password
        )


        # Login successful

        if user is not None:

            return Response(
                {
                    "message":
                    "Login successful",

                    "username":
                    user.username,

                    "user_id":
                    user.id
                },
                status=status.HTTP_200_OK
            )


        # Login failed

        return Response(
            {
                "message":
                "Invalid username or password"
            },
            status=status.HTTP_401_UNAUTHORIZED
        )