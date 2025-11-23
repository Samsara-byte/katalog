#!/bin/bash

# Kill any processes using ports 3000, 3001
echo "Killing any running React apps on ports 3000 and 3001..."
fuser -k 3000/tcp
fuser -k 3001/tcp
sleep 5
# Start XAMPP
echo "Starting XAMPP..."
sudo /opt/lampp/lampp start
sleep 5
# Start Go backend
echo "Starting Go backend..."
(cd /opt/lampp/htdocs/katalog/backend && go run main.go) &
sleep 5
# Start Admin React app on port 3001 without opening browser
echo "Starting Admin React app on port 3001..."
(cd /opt/lampp/htdocs/katalog/frontend/admin && PORT=3001 BROWSER=none npm start) &
sleep 5
# Start Home React app on port 3000 and open browser
echo "Starting Home React app on port 3000..."
(cd /opt/lampp/htdocs/katalog/frontend/home && PORT=3000 npm start) &

echo "✅ All services started: Home=3000, Admin=3001, Backend=8080"
