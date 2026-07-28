from decimal import Decimal

from django.db import transaction

from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework import status

from .models import Sale, SaleItem
from .serializers import (
    SaleSerializer,
    SaleItemSerializer
)


# =========================================================
# SALE VIEWSET
# =========================================================

class SaleViewSet(viewsets.ModelViewSet):

    queryset = Sale.objects.all().order_by("-id")

    serializer_class = SaleSerializer

    # =====================================================
    # CREATE SALE
    # =====================================================

    @transaction.atomic
    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        # -----------------------------------------------
        # Save Sale
        # -----------------------------------------------

        sale = serializer.save()

        # -----------------------------------------------
        # Get Customer
        # -----------------------------------------------

        customer = sale.customer

        # -----------------------------------------------
        # Sale Amount
        # -----------------------------------------------

        sale_amount = Decimal(
            str(sale.grand_total or 0)
        )

        # -----------------------------------------------
        # Paid Amount
        # -----------------------------------------------

        paid_amount = Decimal(
            str(sale.paid_amount or 0)
        )

        # -----------------------------------------------
        # Calculate Outstanding
        # -----------------------------------------------

        outstanding_amount = (
            sale_amount - paid_amount
        )

        if outstanding_amount < 0:
            outstanding_amount = Decimal("0.00")

        # -----------------------------------------------
        # Update Customer Outstanding
        # -----------------------------------------------

        customer.outstanding = (
            Decimal(
                str(customer.outstanding or 0)
            )
            + outstanding_amount
        )

        customer.save(
            update_fields=[
                "outstanding"
            ]
        )

        # -----------------------------------------------
        # Response
        # -----------------------------------------------

        response_serializer = self.get_serializer(
            sale
        )

        return Response(
            {
                "message":
                    "Sale created successfully",

                "sale":
                    response_serializer.data,

                "customer_outstanding":
                    customer.outstanding,
            },
            status=status.HTTP_201_CREATED
        )


# =========================================================
# SALE ITEM VIEWSET
# =========================================================

class SaleItemViewSet(
    viewsets.ModelViewSet
):

    queryset = SaleItem.objects.all().order_by("-id")

    serializer_class = SaleItemSerializer