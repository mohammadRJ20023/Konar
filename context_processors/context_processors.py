from music.models import Genre




def Genres(request):
    
    genres = Genre.objects.all()[:4]
    return {'genres':genres}