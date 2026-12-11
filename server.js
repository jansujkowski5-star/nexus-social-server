const express = require('express');
const app = express();
app.use(express.json());

const users = {};

app.post('/register', (req, res) => {
    const { nick, password } = req.body;
    if (!nick || !password) return res.status(400).json({ error: 'Brak danych' });
    if (users[nick]) return res.status(400).json({ error: 'Nick jest już zajęty' });

    users[nick] = { password, friends: [], activeWorldIp: null, allowedGuests: null };
    res.json({ success: true });
});

app.post('/login', (req, res) => {
    const { nick, password } = req.body;
    const user = users[nick];
    if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Błędny nick lub hasło' });
    }
    res.json({ success: true, friends: user.friends });
});

app.post('/change-password', (req, res) => {
    const { nick, newPassword } = req.body;
    if (!users[nick]) return res.status(404).json({ error: 'Nie znaleziono konta' });
    users[nick].password = newPassword;
    res.json({ success: true });
});

app.post('/friends/add', (req, res) => {
    const { nick, friendNick } = req.body;
    if (!users[nick] || !users[friendNick]) {
        return res.status(404).json({ error: 'Taki gracz nie ma jeszcze konta!' });
    }
    if (!users[nick].friends.includes(friendNick)) users[nick].friends.push(friendNick);
    if (!users[friendNick].friends.includes(nick)) users[friendNick].friends.push(nick);
    res.json({ success: true });
});

app.post('/friends/remove', (req, res) => {
    const { nick, friendNick } = req.body;
    if (users[nick]) {
        users[nick].friends = users[nick].friends.filter(f => f !== friendNick);
    }
    res.json({ success: true });
});

app.post('/world/host', (req, res) => {
    const { nick, ip, allowedGuests } = req.body;
    if (users[nick]) {
        users[nick].activeWorldIp = ip;
        users[nick].allowedGuests = allowedGuests;
    }
    res.json({ success: true });
});

app.get('/friends/:nick', (req, res) => {
    const user = users[req.params.nick];
    if (!user) return res.json({ friends: [] });

    const list = user.friends.map(friendName => {
        const friendData = users[friendName];
        let joinIp = null;
        if (friendData && friendData.activeWorldIp) {
            if (!friendData.allowedGuests || friendData.allowedGuests.includes(req.params.nick)) {
                joinIp = friendData.activeWorldIp;
            }
        }
        return { name: friendName, joinIp };
    });

    res.json({ friends: list });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Serwer Nexus Social działa na porcie ${PORT}`));
