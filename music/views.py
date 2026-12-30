from django.shortcuts import render, get_object_or_404, redirect
from .models import Track, Artist, Album, Genre
from core.models import Like
from comments.models import Comment
from blog.models import Article

from comments.forms import CommentForm
from django.views.generic import ListView
from django.contrib.contenttypes.models import ContentType
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse



def Track_Detail_View(request, slug):
    
    track = get_object_or_404(Track, slug=slug)
    track.play_count += 1
    track.save(update_fields=["play_count"])
    
    track_type = ContentType.objects.get_for_model(Track)
    
    
    
    if request.method == "POST":
        form = CommentForm(request.POST)
        parent_id = request.POST.get("parent")
        if form.is_valid():
            body = form.cleaned_data.get("body")
            
            comments =  Comment.objects.create(
                    user = request.user,
                    content_type = track_type,
                    object_id = track.id,
                    parent_id = parent_id or None,
                    body = body
                )
            return redirect("music:detail", slug=track.slug)       
        
    form = CommentForm()
    
    comments =  Comment.objects.filter(
        content_type = track_type,
        object_id = track.id
    ).order_by('-created_at')
    
    return render(request, "music/track_detail.html", {
        "track":track, 
        'comments':comments, 
        'form':form,
        
        })





class Artist_List_View(ListView):

    model = Artist

    template_name = "music/artists_list.html"

    context_object_name = "artists"

    paginate_by = 12

    queryset = Artist.objects.prefetch_related(
        "tracks",
        "albums",
        "tracks__genre"
    )

    def get_context_data(self, **kwargs):

        context = super().get_context_data(**kwargs)

        context["total_albums"] = Album.objects.count()
        context["total_tracks"] = Track.objects.count()

        return context
    
 #-----------Artist_Track_List_View-----------#
 
class Artist_Track_List_View(ListView):
    
    model = Track
    template_name = "music/track_list.html"
    context_object_name ="tracks"
    paginate_by = 15
    
    def get_queryset(self):
        
        self.artist = get_object_or_404(Artist, slug = self.kwargs['slug'])
        
        return Track.objects.filter(artist=self.artist)
    
    
        
 #-----------Artist_Album_List_View-----------#  
class Artist_Album_List_View(ListView):
    
    model = Album
    template_name = "music/album_list.html"
    context_object_name = "albums"
    paginate_by = 15 
    
    def get_queryset(self):
        
        self.artist = get_object_or_404(Artist, slug = self.kwargs['slug'])
        return Album.objects.filter(artist=self.artist)
    
    
    
#-----------Genre_Track_List_View-----------#  
  
class Genre_Track_List_View(ListView):
    
    model = Track
    template_name = "music/track_list.html"
    context_object_name ="tracks"
    paginate_by = 15
    
    def get_queryset(self):
        self.genre = get_object_or_404(Genre, slug=self.kwargs['slug'])
        return Track.objects.filter(genre = self.genre)
    
        
        
#-----------Artist_Detail_View-----------#
 
 
def Artist_Detail_View(request, slug):
    
    artist = get_object_or_404(Artist.objects.prefetch_related("tracks", "albums"), slug=slug)
    
    context = {
        "artist": artist,
        "tracks": artist.tracks.all(),
        "albums": artist.albums.all()
    }
    
    return render(request, "music/artist_detail.html", context)

def Album_detail_View(reqeust, slug):
    
    album = get_object_or_404(
        Album.objects.select_related("artist", "genre").prefetch_related("tracks"),
        slug=slug
    )
    other_albums = Album.objects.exclude(
        artist=album.artist
    ).select_related("artist").order_by("-created_at")[:3]
    
    context ={
        "album":album,
        "tracks": album.tracks.all(),
        "other_albums": other_albums
    }
    
    return render(reqeust, "music/album_detail.html", context)

class Track_List_View(ListView):
    
    model = Track
    template_name = "music/track_list.html"
    paginate_by = 15
    queryset = Track.objects.all()
    context_object_name = "tracks"

    
    
    
class Album_List_View(ListView):
    model = Album
    template_name = "music/album_list.html"
    paginate_by = 15
    queryset = Album.objects.all()
    context_object_name = "albums"
    

 
 

def Like_View(request, model_name, pk):
    """Return or toggle the authenticated user's like for a track/article."""
    if request.method not in ("GET", "POST"):
        return JsonResponse({"error": "متد نامعتبر است."}, status=405)

    models = {"track": Track, "article": Article}
    model = models.get(model_name)
    if model is None:
        return JsonResponse({"error": "نوع محتوا معتبر نیست."}, status=400)

    obj = get_object_or_404(model, pk=pk)
    content_type = ContentType.objects.get_for_model(model)
    if request.method == "POST" and not request.user.is_authenticated:
        return JsonResponse({"error": "برای پسندیدن وارد حساب کاربری شوید."}, status=401)

    filters = {"content_type": content_type, "object_id": obj.pk}
    if request.user.is_authenticated:
        filters["user"] = request.user

    if request.method == "POST":
        existing = Like.objects.filter(**filters).first()
        if existing:
            existing.delete()
            liked = False
        else:
            Like.objects.create(**filters)
            liked = True
    else:
        liked = request.user.is_authenticated and Like.objects.filter(**filters).exists()

    count = Like.objects.filter(content_type=content_type, object_id=obj.pk).count()
    return JsonResponse({"liked": liked, "count": count})
