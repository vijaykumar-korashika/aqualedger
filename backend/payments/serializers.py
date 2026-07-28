from rest_framework import serializers

from .models import Payment
from customers.models import Customer


class PaymentSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source="customer.customer_name",
        read_only=True
    )

    customer_code = serializers.CharField(
        source="customer.customer_code",
        read_only=True
    )

    class Meta:

        model = Payment

        fields = [
            "id",
            "customer",
            "customer_name",
            "customer_code",
            "amount",
            "payment_mode",
            "reference_number",
            "notes",
            "payment_date",
        ]

        read_only_fields = [
            "id",
            "customer_name",
            "customer_code",
            "payment_date",
        ]

    def validate(self, data):

        customer = data["customer"]

        amount = data["amount"]

        # Check outstanding amount

        if amount > customer.outstanding:

            raise serializers.ValidationError({
                "amount":
                "Payment amount cannot be greater than outstanding amount."
            })

        # Reference required for non-cash payments

        payment_mode = data.get(
            "payment_mode",
            "Cash"
        )

        reference_number = data.get(
            "reference_number"
        )

        if (
            payment_mode != "Cash"
            and not reference_number
        ):

            raise serializers.ValidationError({
                "reference_number":
                "Reference number is required for this payment mode."
            })

        return data