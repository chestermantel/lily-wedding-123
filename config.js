// Web-app URL of the guest-list script. While empty, the RSVP section says RSVPs aren't open yet.
window.RSVP_LOOKUP_ENDPOINT = "";

// The songs. Every .mp3 or .m4a in the songs folder becomes a record on the jukebox, and they play in a new random order each visit, round and round.
// This list is written by redesign/models/refresh_versions.py: put a file in the folder (or take one out) and run it. The order of the lines makes no difference.
window.SONGS = [
  "songs/deeper-than-the-holler.mp3",
  "songs/randy-travis-forever-and-ever-amen-official-music-video.mp3",
  "songs/reo-speedwagon-can-t-fight-this-feeling-official-hd-video.mp3",
  "songs/the-steeldrivers-i-choose-you-official-lyric-video.mp3",
  "songs/justin-bieber-daisies-audio.mp3"
];

// What it says on each record: the song, then who it is by. A song that is missing here is labelled from its file name.
window.SONG_LABELS = {
  "songs/deeper-than-the-holler.mp3": ["Deeper Than the Holler", "Randy Travis"],
  "songs/randy-travis-forever-and-ever-amen-official-music-video.mp3": ["Forever and Ever, Amen", "Randy Travis"],
  "songs/reo-speedwagon-can-t-fight-this-feeling-official-hd-video.mp3": ["Can\u2019t Fight This Feeling", "REO Speedwagon"],
  "songs/the-steeldrivers-i-choose-you-official-lyric-video.mp3": ["I Choose You", "The SteelDrivers"],
  "songs/justin-bieber-daisies-audio.mp3": ["Daisies", "Justin Bieber"]
};
