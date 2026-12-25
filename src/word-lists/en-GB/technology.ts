import type { DeckId } from '../decks.ts'
import type { DeckContent } from '../types.ts'

export const technology = {
  'gadgets': {
    name: 'Gadgets',
    words: {
      Easy: [
        'Smartphone', 'Tablet', 'Laptop', 'Smartwatch', 'TV Remote',
        'Headphones', 'Earbuds', 'Bluetooth Speaker', 'Games Console', 'Game Controller',
        'Digital Camera', 'Webcam', 'Microphone', 'Printer', 'Computer Mouse',
        'Keyboard', 'Calculator', 'Alarm Clock', 'Torch', 'Doorbell',
        'Electric Toothbrush', 'Hairdryer', 'Hair Straighteners', 'Electric Razor', 'Electric Fan',
        'Kettle', 'Toaster', 'Microwave', 'Blender', 'Waffle Maker',
        'Popcorn Maker', 'Air Fryer', 'Vacuum Cleaner', 'Sewing Machine', 'Bathroom Scales',
        'Digital Thermometer', 'Smoke Alarm', 'Walkie-Talkie', 'Stopwatch', 'Electric Scooter',
        'Remote-Control Car', 'Robot Toy', 'Handheld Games Console', 'DVD Player', 'CD Player',
        'Record Player', 'Radio', 'Desk Lamp', 'Bike Light', 'Phone Charger',
      ],
      Medium: [
        'Dash Cam', 'Sat Nav', 'Fitness Tracker', 'VR Headset', 'E-reader',
        'Smart Speaker', 'Video Doorbell', 'Smart Plug', 'Robot Vacuum', 'Power Bank',
        'Wireless Charging Pad', 'USB Stick', 'External Hard Drive', 'Wi-Fi Router', 'Graphics Tablet',
        'Document Scanner', 'Label Maker', 'Photo Printer', 'Projector', 'Digital Photo Frame',
        'Action Camera', 'Instant Camera', 'Camera Drone', 'Selfie Stick', 'Trail Camera',
        'Barcode Scanner', 'Laser Pointer', 'Metal Detector', 'Pedometer', 'Baby Monitor',
        'Pet Tracker', 'Automatic Pet Feeder', 'Weather Station', 'Electric Blanket', 'Heated Hand Warmer',
        'Dehumidifier', 'Air Purifier', 'Humidifier', 'Water Flosser', 'Soda Maker',
        'Rice Cooker', 'Bread Maker', 'Electric Can Opener', 'Mini Fridge', 'Food Dehydrator',
        'Luggage Scales', 'Stud Finder', 'Electric Screwdriver', 'Tamagotchi', 'Pager',
      ],
      Hard: [
        'Thermal Imaging Camera', 'Digital Callipers', 'Laser Distance Meter', 'Digital Anemometer', 'Sound Level Meter',
        'Light Meter', 'Refractometer', 'pH Meter', 'USB Microscope', 'Inspection Camera',
        'Ultrasonic Cleaner', 'Geiger Counter', 'Oscilloscope', 'Multimeter', 'Logic Analyser',
        'Signal Generator', 'Bench Power Supply', 'Soldering Station', 'Refreshable Braille Display', 'Portable Document Camera',
        '3D Scanner', '3D Printer', 'Pen Plotter', 'Vinyl Cutter', 'Film Scanner',
        'Slide Projector', 'Teleprompter', 'Camera Gimbal', 'Camera Slider', 'Panoramic Camera',
        'Digital Audio Recorder', 'MIDI Keyboard', 'Loop Pedal', 'Drum Machine', 'Guitar Tuner',
        'Electronic Metronome', 'Cassette Walkman', 'MiniDisc Player', 'Pocket Translator', 'Digital Voice Changer',
        'Sous Vide Circulator', 'Induction Hob', 'Vacuum Sealer', 'Milk Frother', 'Spiraliser',
        'Electronic Spirit Level', 'Tyre Pressure Gauge', 'Laser Tachometer', 'Digital Moisture Meter', 'Electronic Total Station',
      ],
    },
  },
  'emojis': {
    name: 'Emojis',
    words: {
      Easy: [
        '😂', '😭', '😴', '😡', '😱', '😉', '😘', '🤣', '😊', '😋',
        '😎', '😇', '😍', '😛', '😮', '🥶', '🥵', '🤢', '🤮', '🤧',
        '🤫', '🤔', '😤', '😳', '👍', '👎', '👋', '👏', '🙏', '💪',
        '🐶', '🐱', '🐸', '🐵', '🐔', '🐘', '🦁', '🐧', '🐍', '🐭',
        '🐷', '🐰', '🐴', '🦈', '🦆', '👻', '🤖', '🤡', '🧟', '🐝',
      ],
      Medium: [
        '🤓', '🥳', '😬', '🙄', '😒', '😏', '🤤', '🤯', '🥱', '🤐',
        '🤒', '🤕', '😵', '🤑', '🙈', '🙉', '🙊', '🤷', '🤦', '💃',
        '🕺', '🏃', '🏊', '🚴', '🤸', '🧘', '🤹', '🏄', '🏇', '🏂',
        '🏌️', '🤺', '🏋️', '🧗', '🎤', '🎸', '🎻', '🥁', '🎺', '📸',
        '🎣', '🥊', '🏹', '🚣', '🪥', '🪒', '🧹', '🪁', '🪄', '🤝',
      ],
      Hard: [
        '🥸', '🫡', '🫢', '🫣', '🫠', '🥴', '🥹', '🤥', '😶‍🌫️', '🤨',
        '🫤', '😮‍💨', '🙃', '😵‍💫', '🤭', '🧏', '🧑‍🦯', '🧑‍🚀', '🧑‍🚒', '🧑‍⚖️',
        '🧑‍🔧', '🧑‍🍳', '🧑‍🔬', '🧑‍🎨', '🧑‍⚕️', '🧑‍🌾', '🧑‍✈️', '🧑‍🏫', '🧑‍💻', '🕵️',
        '🥷', '👷', '💂', '🤵', '🧛', '🧜', '🧞', '🧚', '🦥', '🦩',
        '🦀', '🦘', '🦭', '🦔', '🦨', '🐙', '🦚', '🦞', '🐌', '🦍',
      ],
    },
  },
} satisfies Partial<Record<DeckId, DeckContent>>
