import json
from django.http import JsonResponse
from django.contrib.auth import authenticate
from django.views.decorators.csrf import csrf_exempt


# ADDED: This decorator prevents Django from blocking the API request with a 403 HTML page

@csrf_exempt 
def login_user(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            username = data.get("username")
            password = data.get("password")

            user = authenticate(username=username, password=password)

            if user is not None:
                return JsonResponse({
                    "status": True,
                    "username": user.username
                })

            return JsonResponse({
                "status": False,
                "message": "Invalid username or password"
            })
            
        except json.JSONDecodeError:
            return JsonResponse({
                "status": False, 
                "message": "Invalid JSON format received."
            }, status=400)

    return JsonResponse({
        "status": False,
        "message": "Invalid request method"
    }, status=405)
    
    
    
    
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .serializers import RegisterSerializer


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
        
        