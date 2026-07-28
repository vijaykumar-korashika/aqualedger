# backend_core/urls.py

from django.contrib import admin
from django.urls import path, include


urlpatterns = [

    path(
        "admin/",
        admin.site.urls
    ),

    path(
        "api/",
        include("api.urls")
    ),
    
    
    path(
        "api/",
        include("customers.urls")
    ),

    path(
        "api/auth/",
        include("accounts.urls")
    ),
    
    path(
        "products/",
        include("products.urls")
    ),
    
    path(
        "sales/",
        include("sales.urls")
    ),
    
    path(
        "payments/",
        include("payments.urls")
    ),
    
    
    path(
        "expenses/",
        include("expenses.urls")
    ),

    

    path(
        "dashboard/",
        include("dashboard.urls")
    ),
    
    

        path(
            "reports/",
            include("reports.urls")
    ),
    
    
]