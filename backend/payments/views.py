from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework import status

from django.db import transaction

from .models import Payment
from .serializers import PaymentSerializer


class PaymentViewSet(viewsets.ModelViewSet):

    queryset = Payment.objects.all().order_by(
        "-payment_date"
    )

    serializer_class = PaymentSerializer

    @transaction.atomic
    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        payment = serializer.save()

        # Get customer

        customer = payment.customer

        # Reduce outstanding amount

        customer.outstanding = (
            customer.outstanding
            - payment.amount
        )

        # Prevent negative outstanding

        if customer.outstanding < 0:

            customer.outstanding = 0

        customer.save(
            update_fields=[
                "outstanding"
            ]
        )

        response_serializer = self.get_serializer(
            payment
        )

        return Response(
            {
                "message":
                "Payment recorded successfully",

                "payment":
                response_serializer.data,

                "remaining_outstanding":
                customer.outstanding,
            },
            status=status.HTTP_201_CREATED
        )
        
        