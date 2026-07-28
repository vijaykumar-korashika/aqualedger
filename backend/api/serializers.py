from django.contrib.auth.models import User
from rest_framework import serializers
import re


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    password2 = serializers.CharField(
        write_only=True
    )

    class Meta:
        model = User

        fields = [
            "username",
            "email",
            "password",
            "password2"
        ]

    def validate(self, data):

        password = data["password"]

        # -----------------------------------
        # Password Confirmation
        # -----------------------------------

        if password != data["password2"]:
            raise serializers.ValidationError({
                "password2": "Passwords do not match."
            })


        # -----------------------------------
        # Password Length
        # -----------------------------------

        if len(password) < 8:
            raise serializers.ValidationError({
                "password": "Password must be at least 8 characters long."
            })


        # -----------------------------------
        # Uppercase Validation
        # -----------------------------------

        if not re.search(r"[A-Z]", password):
            raise serializers.ValidationError({
                "password": "Password must contain at least one uppercase letter."
            })


        # -----------------------------------
        # Lowercase Validation
        # -----------------------------------

        if not re.search(r"[a-z]", password):
            raise serializers.ValidationError({
                "password": "Password must contain at least one lowercase letter."
            })


        # -----------------------------------
        # Number Validation
        # -----------------------------------

        if not re.search(r"[0-9]", password):
            raise serializers.ValidationError({
                "password": "Password must contain at least one number."
            })


        # -----------------------------------
        # Special Character Validation
        # -----------------------------------

        if not re.search(r"[@$!%*?&#]", password):
            raise serializers.ValidationError({
                "password": (
                    "Password must contain at least one special character "
                    "(@, $, !, %, *, ?, &, #)."
                )
            })


        # -----------------------------------
        # Username Already Exists
        # -----------------------------------

        if User.objects.filter(
            username=data["username"]
        ).exists():

            raise serializers.ValidationError({
                "username": "Username already exists."
            })


        # -----------------------------------
        # Email Already Exists
        # -----------------------------------

        if User.objects.filter(
            email=data["email"]
        ).exists():

            raise serializers.ValidationError({
                "email": "Email already exists."
            })


        return data


    def create(self, validated_data):

        # Remove password2
        validated_data.pop("password2")

        # Create user securely
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"]
        )

        return user