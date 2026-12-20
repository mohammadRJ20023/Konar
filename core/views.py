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


class MusicSearchView(ListView):

    template_name = "core/search_results.html"

    def get(self, request):

        query = request.GET.get("q", "").strip()

        tracks = Track.objects.none()
        albums = Album.objects.none()
        genres = Genre.objects.none()

        if query:
            tracks = Track.objects.filter(
                title__icontains=query
            )

            albums = Album.objects.filter(
                title__icontains=query
            )

            genres = Genre.objects.filter(
                name__icontains=query
            )

        context = {
            "query": query,
            "tracks": tracks,
            "albums": albums,
            "genres": genres,

            "total_results": (
                tracks.count() +
                albums.count() +
                genres.count()
            )
        }

        return render(request, self.template_name, context)