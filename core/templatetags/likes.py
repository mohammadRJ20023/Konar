from django import template
from django.contrib.contenttypes.models import ContentType
from django.urls import reverse

from core.models import Like

register = template.Library()


@register.simple_tag(takes_context=True)
def like_state(context, obj):
    """وضعیت لایک یک آبجکت (آهنگ، مقاله یا کامنت) برای کاربر فعلی."""
    name = obj._meta.model_name
    likes = Like.objects.filter(
        content_type=ContentType.objects.get_for_model(obj),
        object_id=obj.pk,
    )
    user = context["request"].user
    return {
        "liked": user.is_authenticated and likes.filter(user=user).exists(),
        "count": likes.count(),
        "url": reverse("music:like", args=[name, obj.pk]),
    }
