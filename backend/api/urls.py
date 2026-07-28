from django.urls import path
from .views import login_user
from .views import RegisterView

urlpatterns = [
    path("login/", login_user),
    path('register/',RegisterView.as_view(),name='register')
]