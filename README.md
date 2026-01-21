Bear Sighting Visualization Project (Yamaguchi, 2025)

Overview

This project is a map-based visualization built with Re:Earth Visualizer, showcasing bear sighting records published by the Yamaguchi Prefectural Police in 2025.

The goal of this project is to:
	•	Convert publicly available CSV data into an interactive map
	•	Visualize bear sightings as point features
	•	Support monthly filtering
	•	Allow users to click each point to view detailed information
	•	Explore practical issues and solutions when using open data in GIS / web visualization

This repository also serves as a Re:Earth Plugin development example, demonstrating how to:
	•	Load external CSV data
	•	Dynamically generate map layers
	•	Enable communication between multiple widgets
	•	Build a basic data-driven GIS UI

⸻

Data Source

Dataset
Bear Sighting Information 2025 (Yamaguchi Prefectural Police)

Source
	•	Yamaguchi Open Data Platform (CKAN)
	•	Data provider: Yamaguchi Prefectural Police

Format
	•	CSV
	•	Main fields include:
	•	Date
	•	Latitude / Longitude
	•	Location
	•	Description
	•	Number of bears
	•	Body size
	•	Police station

Data Preprocessing

The original CSV contained several issues:
	•	Line breaks inside cells
	•	Commas in text fields causing column misalignment
	•	Mixed date formats
	•	Trailing empty rows
	•	Non-UTF-8 encoding

➡️ A cleaned CSV is used in this project to ensure stable parsing and visualization.

⸻

How the Data Is Used
	1.	The plugin loads the CSV from an external URL
	2.	The CSV is parsed inside the plugin (JavaScript)
	3.	Each row is converted into a map point feature
	4.	Data is filtered by the selected month
	5.	Map layers are dynamically updated
	6.	When a point is clicked, its attributes are sent to the detail widget and displayed in the UI

Use cases
	•	Spatial distribution of bear sightings
	•	Temporal analysis by month
	•	Detailed inspection of individual events
	•	GIS education / plugin development reference

⸻

Plugin Overview

This project consists of two Re:Earth widget plugins working together.

Filter Widget
	•	Loads and parses CSV data
	•	Provides UI for monthly filtering
	•	Controls which points are displayed on the map
	•	Sends selected feature data to other widgets

Detail Widget
	•	Receives feature data from the filter widget
	•	Displays details when a point is selected
	•	Can be shown or hidden by the user

⸻

Plugin Structure

plugin/
├── reearth.yml
├── kuma-filter.js
└── kuma-detail.js

	•	reearth.yml: Plugin definition (ID, widgets, layout)
	•	Widget scripts:
	•	Build UI using reearth.ui.show()
	•	Control map layers via reearth.layers.*
	•	Communicate between widgets using reearth.extension.postMessage()

⸻

How to Run

Option 1: Plugin Playground (Recommended)
	1.	Open: https://visualizer.reearth.io/plugin-playground
	2.	Create a new plugin
	3.	Paste or import:
	•	reearth.yml
	•	kuma-filter.js
	•	kuma-detail.js
	4.	Run the plugin to see the visualization

Option 2: Install in Re:Earth Visualizer
	1.	Package the plugin files as a ZIP
	2.	Install the plugin in a Re:Earth project
	3.	Add widgets and open the published scene

⸻

Why This Project
	•	Demonstrates real-world use of open data in GIS visualization
	•	Documents common issues in CKAN CSV datasets
	•	Provides a reusable Re:Earth plugin example
	•	Explores visualization approaches for disaster prevention and wildlife risk awareness

⸻

License / Notes
	•	Dataset copyright belongs to the original data provider
	•	This project is intended for research, learning, and demonstration purposes
	•	Plugin code is free to reference and modify

⸻
