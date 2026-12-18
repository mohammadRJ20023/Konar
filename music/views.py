from django.shortcuts import render, get_object_or_404, redirect
from .models import Track, Artist, Album, Genre
from core.models import Like
from comments.models import Comment
from blog.models import Article
from core.models import AppStat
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
    
    def get_context_data(self, **kwargs):
            context = super().get_context_data(**kwargs)
            context["app_stats"]= AppStat.objects.first()
            return context
        
 #-----------Artist_Album_List_View-----------#  
class Artist_Album_List_View(ListView):
    
    model = Album
    template_name = "music/album_list.html"
    context_object_name = "albums"
    paginate_by = 15 
    
    def get_queryset(self):
        
        self.artist = get_object_or_404(Artist, slug = self.kwargs['slug'])
        return Album.objects.filter(artist=self.artist)
    
    def get_context_data(self, **kwargs):
                context = super().get_context_data(**kwargs)
                context["app_stats"]= AppStat.objects.first()
                return context
    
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
    
    album = get_object_or_404(Album.objects.prefetch_related("tracks"), slug=slug)
    context ={
        "album":album,
        "tracks": album.tracks.all()
    }
    
    return render(reqeust, "music/album_detail.html", context)

class Track_List_View(ListView):
    
    model = Track
    template_name = "music/track_list.html"
    paginate_by = 15
    queryset = Track.objects.all()
    context_object_name = "tracks"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["app_stats"]= AppStat.objects.first()
        return context
    
    
class Album_List_View(ListView):
    model = Album
    template_name = "music/album_list.html"
    paginate_by = 15
    queryset = Album.objects.all()
    context_object_name = "albums"
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["app_stats"] = AppStat.objects.first()
        return context
 
 

@login_required
def Like_View(request, model_name, pk):

    models = {
        'track': Track,
        'article': Article,
    }

    model = models.get(model_name)
    obj = get_object_or_404(model, pk=pk)
    content_type = ContentType.objects.get_for_model(model)


    if request.method == 'GET':
        liked = Like.objects.filter(
            content_type=content_type,
            object_id=obj.id,
            user=request.user
        ).exists()


    else:
        try:
            like = Like.objects.get(
                content_type=content_type,
                object_id=obj.id,
                user=request.user
            )
            like.delete()
            liked = False
        except:
            Like.objects.create(
                content_type=content_type,
                object_id=obj.id,
                user=request.user
            )
            liked = True

    count = Like.objects.filter(content_type=content_type, object_id=obj.id).count()
    return JsonResponse({'liked': liked, 'count': count})  