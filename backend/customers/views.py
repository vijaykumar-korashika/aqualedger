import json

from django.http import JsonResponse
from django.contrib.auth import authenticate
from django.views.decorators.csrf import csrf_exempt

from rest_framework import viewsets

from .models import Customer
from .serializers import CustomerSerializer


# =========================================================
# LOGIN
# =========================================================

@csrf_exempt
def login_user(request):

    if request.method == "POST":

        try:

            data = json.loads(request.body)

            username = data.get("username")
            password = data.get("password")

            user = authenticate(
                username=username,
                password=password
            )

            if user:

                return JsonResponse(
                    {
                        "status": True,
                        "username": user.username
                    },
                    status=200
                )

            return JsonResponse(
                {
                    "status": False,
                    "message": "Invalid username or password"
                },
                status=401
            )

        except Exception as error:

            return JsonResponse(
                {
                    "status": False,
                    "message": str(error)
                },
                status=400
            )

    return JsonResponse(
        {
            "status": False,
            "message": "Only POST method is allowed"
        },
        status=405
    )


# =========================================================
# CUSTOMER VIEWSET
# =========================================================

class CustomerViewSet(viewsets.ModelViewSet):

    queryset = Customer.objects.all().order_by("-id")

    serializer_class = CustomerSerializer
    
    
    
    
from decimal import Decimal

from django.db.models import Sum
from django.db.models.functions import Coalesce

from rest_framework import viewsets
from rest_framework.response import Response

from .models import Customer
from .serializers import CustomerSerializer

from sales.models import Sale
from payments.models import Payment


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all().order_by("-id")
    serializer_class = CustomerSerializer

    def retrieve(self, request, *args, **kwargs):
        customer = self.get_object()
        customer_data = self.get_serializer(customer).data

        sales_qs = Sale.objects.filter(customer=customer)
        payments_qs = Payment.objects.filter(customer=customer)

        total_purchases = sales_qs.aggregate(
            total=Coalesce(Sum("grand_total"), Decimal("0.00"))
        )["total"] or Decimal("0.00")

        total_payments = payments_qs.aggregate(
            total=Coalesce(Sum("amount"), Decimal("0.00"))
        )["total"] or Decimal("0.00")

        current_outstanding = Decimal(str(customer.outstanding or 0))

        # If your Customer model has credit_limit, it will use it.
        # If not, available_credit will stay 0.
        credit_limit = Decimal(str(getattr(customer, "credit_limit", 0) or 0))
        available_credit = credit_limit - current_outstanding if credit_limit > 0 else Decimal("0.00")
        if available_credit < 0:
            available_credit = Decimal("0.00")

        invoices = [
            {
                "invoice_no": sale.sale_code,
                "date": sale.sale_date,
                "amount": float(sale.grand_total),
                "status": sale.payment_status,
            }
            for sale in sales_qs.order_by("-sale_date")[:10]
        ]

        payments = [
            {
                "date": payment.payment_date,
                "mode": payment.payment_mode,
                "reference": getattr(payment, "reference_number", ""),
                "amount": float(payment.amount),
            }
            for payment in payments_qs.order_by("-payment_date")[:10]
        ]

        ledger = []
        for sale in sales_qs.order_by("-sale_date")[:10]:
            ledger.append({
                "date": sale.sale_date,
                "reference": sale.sale_code,
                "description": "Sale",
                "debit": float(sale.grand_total),
                "credit": 0,
                "balance": float(current_outstanding),
            })

        for payment in payments_qs.order_by("-payment_date")[:10]:
            ledger.append({
                "date": payment.payment_date,
                "reference": getattr(payment, "reference_number", ""),
                "description": "Payment",
                "debit": 0,
                "credit": float(payment.amount),
                "balance": float(current_outstanding),
            })

        # newest first
        ledger = sorted(ledger, key=lambda x: x["date"], reverse=True)

        return Response({
            "customer": customer_data,
            "summary": {
                "current_outstanding": float(current_outstanding),
                "total_purchases": float(total_purchases),
                "total_payments": float(total_payments),
                "available_credit": float(available_credit),
            },
            "ledger": ledger,
            "invoices": invoices,
            "payments": payments,
        })