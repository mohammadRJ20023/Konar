from django.db import models
from django.contrib.auth.models import User
from music.models import Track, Genre, Artist, Album
from django.contrib.contenttypes.models import ContentType
from django.contrib.contenttypes.fields import GenericForeignKey



class Like(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="likes")
    content_type = models.ForeignKey(ContentType, on_delete=models.CASCADE)
    object_id = models.PositiveIntegerField()
    content_object = GenericForeignKey("content_type" , "object_id")
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.content_type.name}-{self.user.username}"
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "content_type", "object_id"],
                name="unique_user_content_like"
            )
        ]
        indexes = [
            models.Index(fields=["content_type", "object_id"])
        ]