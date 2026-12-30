from django.urls import path
from .import views


app_name = 'music'

urlpatterns = [
    path("detail/<slug:slug>", views.Track_Detail_View, name="detail"),
    path("Artist/<slug:slug>", views.Artist_Detail_View, name ="artist"),
    path("Artist_list", views.Artist_List_View.as_view(), name="artist_list"),
    path("Artist/<slug:slug>/tracks/", views.Artist_Track_List_View.as_view(), name="artist_tracks"),
    path("Artist/<slug:slug>/albums/", views.Artist_Album_List_View.as_view(), name="artist_albums"),
    path("traks", views.Track_List_View.as_view(), name="list"),
    path("albums", views.Album_List_View.as_view(),name="album_list"),
    path("album/<slug:slug>", views.Album_detail_View, name ="album_detail"),
    path('like/<str:model_name>/<int:pk>/', views.Like_View, name='like'),
    path('genre/<str:slug>', views.Genre_Track_List_View.as_view(), name="genre_tracks")
    
]
