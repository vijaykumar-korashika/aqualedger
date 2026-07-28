from rest_framework import serializers

from .models import Expense


class ExpenseSerializer(serializers.ModelSerializer):

    class Meta:

        model = Expense

        fields = "__all__"

        read_only_fields = [
            "id",
            "expense_code",
            "created_at",
            "updated_at",
        ]










