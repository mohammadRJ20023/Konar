from django.shortcuts import render
from music.models import Track, Genre, Album
from blog.models import Article 
from django.views.generic import ListView





def HomeView(request):
    
    music = Track.objects.order_by('-play_count')[:5]
    albums = Album.objects.order_by('-created_at')
    articles = Article.objects.order_by('-created_at')[:3]
    genre = Genre.objects.all()
    
    return render(request, "core/home.html", {"music":music, "genre":genre, "albums": albums, 'articles':articles})

