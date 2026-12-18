from django.db import models
from django.contrib.auth.models import User
from music.models import Track, Genre, Artist, Album
from django.contrib.contenttypes.models import ContentType
from django.contrib.contenttypes.fields import GenericForeignKey





class AppStat(models.Model):
    
    title = models.CharField(max_length=100, editable=False, default="App Stats")
    user_count = models.PositiveIntegerField(null=True, blank=True)
    song_count = models.PositiveIntegerField(null=True, blank=True)
    genre_count = models.PositiveIntegerField(null=True, blank=True)
    artist_count = models.PositiveIntegerField(null=True, blank=True)
    album_count = models.PositiveBigIntegerField(null=True, blank=True)
    
    def save(self, *args, **kwargs):
        if self.user_count is None or self.song_count is None:
            self.user_count = User.objects.all().count()
            self.song_count = Track.objects.all().count()
            self.genre_count = Genre.objects.all().count()
            self.artist_count = Artist.objects.all().count()
            self.album_count = Album.objects.all().count()
        super(AppStat, self).save()
    
    def __str__(self):
        
        return self.title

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