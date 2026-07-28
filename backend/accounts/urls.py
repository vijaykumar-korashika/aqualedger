from django.urls import path

from .views import (
    RegisterView,
    LoginView
)


urlpatterns = [

    # Register
    path(
        "register/",
        RegisterView.as_view(),
        name="register"
    ),


    # Login
    path(
        "login/",
        LoginView.as_view(),
        name="login"
    ),

]