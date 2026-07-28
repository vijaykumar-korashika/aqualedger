from rest_framework import viewsets

from .models import Product
from .serializer import ProductSerializer


class ProductViewSet(
    viewsets.ModelViewSet
):

    # ==========================================
    # Queryset
    # ==========================================

    queryset = (
        Product.objects
        .all()
        .order_by("-id")
    )


    # ==========================================
    # Serializer
    # ==========================================

    serializer_class = ProductSerializer


    # ==========================================
    # Allowed HTTP Methods
    #
    # GET   -> View Products
    # POST  -> Add Product
    #
    # PUT   -> Disabled
    # PATCH -> Disabled
    # DELETE -> Disabled
    # ==========================================

    http_method_names = [
        "get",
        "post",
        "head",
        "options",
    ]