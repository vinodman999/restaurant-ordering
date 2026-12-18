// STARTING menu for the ordering app. Once the admin presses Save in the menu editor (admin.html),
// the menu lives in Firebase and is edited there; this file is then only used as the first copy.
// takeawayOnly: true sections are hidden for table orders.
// choiceLists: options the waiter picks from. An item's "choices" says which list to use and
// how many to pick, e.g. { label: 'Curry', list: 'curry', pick: 2 } shows two curry drop-downs.
window.MENU = {
  "restaurant": "Ashers' Africana",
  "currency": "GBP",
  "categories": [
    {
      "id": "house",
      "name": "House Speciality",
      "vatType": "std",
      "takeawayOnly": false,
      "items": [
        {
          "id": "house-1",
          "no": 1,
          "name": "Mini Thali",
          "price": 11.5,
          "note": "3 Roti, 1 Veg Curry, Rice, Dal",
          "choices": [
            {
              "label": "Roti type",
              "list": "roti",
              "pick": 1
            },
            {
              "label": "Curry",
              "list": "curry",
              "pick": 1
            }
          ]
        },
        {
          "id": "house-2",
          "no": 2,
          "name": "Gujarati Thali",
          "price": 15,
          "note": "4 Roti, 2 Veg Curry, Rice, Dal, Papadum",
          "choices": [
            {
              "label": "Roti type",
              "list": "roti",
              "pick": 1
            },
            {
              "label": "Curry",
              "list": "curry",
              "pick": 2
            }
          ]
        },
        {
          "id": "house-3",
          "no": 3,
          "name": "Special Gujarati Thali",
          "price": 19.5,
          "note": "5 Roti, 2 Veg Curry, Rice, Dal, Yoghurt, Papadum, Lassi & Sweet Dish, Samosa, Kachori",
          "choices": [
            {
              "label": "Roti type",
              "list": "roti",
              "pick": 1
            },
            {
              "label": "Curry",
              "list": "curry",
              "pick": 2
            }
          ]
        }
      ]
    },
    {
      "id": "specialties",
      "name": "Specialties",
      "vatType": "std",
      "takeawayOnly": false,
      "items": [
        {
          "id": "specialties-1",
          "no": 1,
          "name": "Roti (5) & 2 Vegetable Curry",
          "price": 11,
          "choices": [
            {
              "label": "Curry",
              "list": "curry",
              "pick": 2
            }
          ]
        },
        {
          "id": "specialties-2",
          "no": 2,
          "name": "Thepla (4) & 2 Vegetable Curry",
          "price": 11,
          "choices": [
            {
              "label": "Curry",
              "list": "curry",
              "pick": 2
            }
          ]
        },
        {
          "id": "specialties-3",
          "no": 3,
          "name": "Rotla (1) & 2 Vegetable Curry",
          "price": 10,
          "choices": [
            {
              "label": "Curry",
              "list": "curry",
              "pick": 2
            }
          ]
        },
        {
          "id": "specialties-4",
          "no": 4,
          "name": "Puri (5) & 2 Vegetable Curry",
          "price": 11,
          "choices": [
            {
              "label": "Curry",
              "list": "curry",
              "pick": 2
            }
          ]
        },
        {
          "id": "specialties-5",
          "no": 5,
          "name": "Plain Paratha (2) & 2 Vegetable Curry",
          "price": 11,
          "choices": [
            {
              "label": "Curry",
              "list": "curry",
              "pick": 2
            }
          ]
        },
        {
          "id": "specialties-6",
          "no": 6,
          "name": "Aloo Paratha (1) & 2 Vegetable Curry",
          "price": 10,
          "choices": [
            {
              "label": "Curry",
              "list": "curry",
              "pick": 2
            }
          ]
        },
        {
          "id": "specialties-7",
          "no": 7,
          "name": "Purun Poli (2) & 2 Vegetable Curry",
          "price": 11,
          "choices": [
            {
              "label": "Curry",
              "list": "curry",
              "pick": 2
            }
          ]
        },
        {
          "id": "specialties-8",
          "no": 8,
          "name": "Rice & 2 Vegetable Curry",
          "price": 10,
          "choices": [
            {
              "label": "Curry",
              "list": "curry",
              "pick": 2
            }
          ]
        },
        {
          "id": "specialties-9",
          "no": 9,
          "name": "Gujarati Fried Rice with Yoghurt",
          "price": 9
        },
        {
          "id": "specialties-10",
          "no": 10,
          "name": "Khichdi, Kadhi & Vegetable Curry",
          "price": 10,
          "choices": [
            {
              "label": "Curry",
              "list": "curry",
              "pick": 1
            }
          ]
        }
      ]
    },
    {
      "id": "starters",
      "name": "Starters",
      "vatType": "std",
      "takeawayOnly": false,
      "items": [
        {
          "id": "starters-1",
          "no": 1,
          "name": "Crispy Bhajia (10 pcs)",
          "price": 9
        },
        {
          "id": "starters-2",
          "no": 2,
          "name": "Dal Bhajia (10 pcs)",
          "price": 9
        },
        {
          "id": "starters-3",
          "no": 3,
          "name": "Onion Bhajia (10 pcs)",
          "price": 9
        },
        {
          "id": "starters-4",
          "no": 4,
          "name": "Methi Bhajia (10 pcs)",
          "price": 9
        },
        {
          "id": "starters-5",
          "no": 5,
          "name": "Mix Bhajia (12 pcs)",
          "price": 13,
          "note": "Crispy, Methi, Onion, Chilli"
        },
        {
          "id": "starters-6",
          "no": 6,
          "name": "Bateta Wada (5 pcs)",
          "price": 7
        },
        {
          "id": "starters-7",
          "no": 7,
          "name": "Veg Samosa (4 pcs)",
          "price": 5
        },
        {
          "id": "starters-8",
          "no": 8,
          "name": "Mini Veg Samosa (7 pcs)",
          "price": 5
        },
        {
          "id": "starters-9",
          "no": 9,
          "name": "Paneer Samosa (4 pcs)",
          "price": 5
        },
        {
          "id": "starters-10",
          "no": 10,
          "name": "Pizza Samosa (4 pcs)",
          "price": 5
        },
        {
          "id": "starters-11",
          "no": 11,
          "name": "Kachori (5 pcs)",
          "price": 5
        },
        {
          "id": "starters-12",
          "no": 12,
          "name": "Mini Spring Rolls (10 pcs)",
          "price": 5
        },
        {
          "id": "starters-13",
          "no": 13,
          "name": "Mogo",
          "price": 6
        },
        {
          "id": "starters-14",
          "no": 14,
          "name": "Masala Mogo (Dry)",
          "price": 8
        },
        {
          "id": "starters-15",
          "no": 15,
          "name": "Masala Mogo (Saucy)",
          "price": 8
        },
        {
          "id": "starters-16",
          "no": 16,
          "name": "Chips",
          "price": 5
        },
        {
          "id": "starters-17",
          "no": 17,
          "name": "Masala Chips",
          "price": 6
        },
        {
          "id": "starters-18",
          "no": 18,
          "name": "Sabudana Vada (4 pcs)",
          "price": 5
        },
        {
          "id": "starters-19",
          "no": 19,
          "name": "Bhel",
          "vatType": "cold",
          "price": 6
        },
        {
          "id": "starters-20",
          "no": 20,
          "name": "Pani Puri",
          "vatType": "cold",
          "price": 4
        },
        {
          "id": "starters-21",
          "no": 21,
          "name": "Sev Bateta Puri",
          "vatType": "cold",
          "price": 6
        },
        {
          "id": "starters-22",
          "no": 22,
          "name": "Khichi (2 pcs)",
          "price": 5
        },
        {
          "id": "starters-23",
          "no": 23,
          "name": "Dahi Vada",
          "vatType": "cold",
          "price": 6
        }
      ]
    },
    {
      "id": "extras",
      "name": "Extras",
      "vatType": "std",
      "takeawayOnly": false,
      "items": [
        {
          "id": "extras-1",
          "no": 1,
          "name": "Roti (per pc)",
          "price": 1
        },
        {
          "id": "extras-2",
          "no": 2,
          "name": "Puri (5 pcs)",
          "price": 5
        },
        {
          "id": "extras-3",
          "no": 3,
          "name": "Thepla (per pc)",
          "price": 1
        },
        {
          "id": "extras-4",
          "no": 4,
          "name": "Rotla (per pc)",
          "price": 3
        },
        {
          "id": "extras-5",
          "no": 5,
          "name": "Plain Paratha (per pc)",
          "price": 2.5
        },
        {
          "id": "extras-6",
          "no": 6,
          "name": "Aloo Paratha (per pc)",
          "price": 4
        },
        {
          "id": "extras-7",
          "no": 7,
          "name": "Purun Poli (per pc)",
          "price": 2.5
        },
        {
          "id": "extras-8",
          "no": 8,
          "name": "Rice or Khichadi (Small)",
          "price": 3.5,
          "choices": [
            {
              "label": "Rice or Khichadi",
              "list": "rice",
              "pick": 1
            }
          ]
        },
        {
          "id": "extras-9",
          "no": 9,
          "name": "Rice or Khichadi (Large)",
          "price": 6,
          "choices": [
            {
              "label": "Rice or Khichadi",
              "list": "rice",
              "pick": 1
            }
          ]
        },
        {
          "id": "extras-10",
          "no": 10,
          "name": "Dal or Kadhi (Small)",
          "price": 3,
          "choices": [
            {
              "label": "Dal or Kadhi",
              "list": "dal",
              "pick": 1
            }
          ]
        },
        {
          "id": "extras-11",
          "no": 11,
          "name": "Dal or Kadhi (Large)",
          "price": 6,
          "choices": [
            {
              "label": "Dal or Kadhi",
              "list": "dal",
              "pick": 1
            }
          ]
        },
        {
          "id": "extras-12",
          "no": 12,
          "name": "Vegetable Curry (Small)",
          "price": 3.5
        },
        {
          "id": "extras-13",
          "no": 13,
          "name": "Vegetable Curry (Large)",
          "price": 7
        }
      ]
    },
    {
      "id": "cold",
      "name": "Cold Drinks",
      "vatType": "std",
      "takeawayOnly": false,
      "items": [
        {
          "id": "cold-1",
          "no": 1,
          "name": "Soft Drink",
          "price": 2.5,
          "note": "Coke, Tango, 7up",
          "choices": [
            {
              "label": "Drink",
              "list": "softdrink",
              "pick": 1
            }
          ]
        },
        {
          "id": "cold-2",
          "no": 2,
          "name": "Orange Juice",
          "price": 4
        },
        {
          "id": "cold-3",
          "no": 3,
          "name": "Fruit Cocktail",
          "price": 4
        },
        {
          "id": "cold-4",
          "no": 4,
          "name": "Fresh Passion Fruit Juice",
          "price": 5
        },
        {
          "id": "cold-5",
          "no": 5,
          "name": "Salted Lassi",
          "vatType": "cold",
          "price": 3
        },
        {
          "id": "cold-6",
          "no": 6,
          "name": "Sweet Lassi",
          "vatType": "cold",
          "price": 4
        },
        {
          "id": "cold-7",
          "no": 7,
          "name": "Mango Lassi",
          "vatType": "cold",
          "price": 4.5
        },
        {
          "id": "cold-8",
          "no": 8,
          "name": "Milkshake",
          "vatType": "cold",
          "price": 5,
          "note": "Vanilla, Strawberry, Chocolate"
        },
        {
          "id": "cold-9",
          "no": 9,
          "name": "Faluda",
          "vatType": "cold",
          "price": 6
        },
        {
          "id": "cold-10",
          "no": 10,
          "name": "Mineral Water",
          "price": 2
        }
      ]
    },
    {
      "id": "hot",
      "name": "Hot Drinks & Desserts",
      "vatType": "std",
      "takeawayOnly": false,
      "items": [
        {
          "id": "hot-1",
          "no": 1,
          "name": "Tea (Masala)",
          "price": 3
        },
        {
          "id": "hot-2",
          "no": 2,
          "name": "Coffee",
          "price": 3
        },
        {
          "id": "hot-3",
          "no": 3,
          "name": "Hot Chocolate",
          "price": 3
        },
        {
          "id": "hot-4",
          "no": 4,
          "name": "Milk",
          "price": 2
        },
        {
          "id": "hot-5",
          "no": 5,
          "name": "Ice Cream",
          "price": 5,
          "note": "Vanilla, Strawberry, Chocolate",
          "choices": [
            {
              "label": "Flavour",
              "list": "icecream",
              "pick": 1
            }
          ]
        },
        {
          "id": "hot-6",
          "no": 6,
          "name": "Shrikhand (Small)",
          "vatType": "cold",
          "price": 2.5
        },
        {
          "id": "hot-7",
          "no": 7,
          "name": "Shrikhand (Large)",
          "vatType": "cold",
          "price": 5.5
        },
        {
          "id": "hot-8",
          "no": 8,
          "name": "Gulab Jambu (4 pcs)",
          "vatType": "cold",
          "price": 4
        }
      ]
    },
    {
      "id": "takeaway",
      "name": "Take Away Only",
      "vatType": "std",
      "takeawayOnly": true,
      "items": [
        {
          "id": "takeaway-1",
          "no": 1,
          "name": "Roti (per pc)",
          "price": 0.7
        },
        {
          "id": "takeaway-2",
          "no": 2,
          "name": "Thepla (per pc)",
          "price": 0.8
        },
        {
          "id": "takeaway-3",
          "no": 3,
          "name": "Purun Poli (per pc)",
          "price": 2
        },
        {
          "id": "takeaway-4",
          "no": 4,
          "name": "Rotla (per pc)",
          "price": 2.5
        },
        {
          "id": "takeaway-5",
          "no": 5,
          "name": "Vegetable Curry (Medium)",
          "price": 4
        },
        {
          "id": "takeaway-6",
          "no": 6,
          "name": "Vegetable Curry (Large)",
          "price": 5.5
        },
        {
          "id": "takeaway-7",
          "no": 7,
          "name": "Rice or Khichadi (Medium)",
          "price": 3,
          "choices": [
            {
              "label": "Rice or Khichadi",
              "list": "rice",
              "pick": 1
            }
          ]
        },
        {
          "id": "takeaway-8",
          "no": 8,
          "name": "Rice or Khichadi (Large)",
          "price": 4,
          "choices": [
            {
              "label": "Rice or Khichadi",
              "list": "rice",
              "pick": 1
            }
          ]
        },
        {
          "id": "takeaway-9",
          "no": 9,
          "name": "Dal or Kadhi (Medium)",
          "price": 3,
          "choices": [
            {
              "label": "Dal or Kadhi",
              "list": "dal",
              "pick": 1
            }
          ]
        },
        {
          "id": "takeaway-10",
          "no": 10,
          "name": "Dal or Kadhi (Large)",
          "price": 4,
          "choices": [
            {
              "label": "Dal or Kadhi",
              "list": "dal",
              "pick": 1
            }
          ]
        }
      ]
    },
    {
      "id": "frozen",
      "name": "Frozen Items - Takeaway",
      "vatType": "zero",
      "takeawayOnly": true,
      "items": [
        {
          "id": "frozen-1",
          "no": 1,
          "name": "Frozen Samosa (10)",
          "price": 6.5
        },
        {
          "id": "frozen-2",
          "no": 2,
          "name": "Frozen Mini Samosa (14)",
          "price": 6.5
        },
        {
          "id": "frozen-3",
          "no": 3,
          "name": "Paneer Samosa (10)",
          "price": 7
        },
        {
          "id": "frozen-4",
          "no": 4,
          "name": "Pizza Samosa (10)",
          "price": 6.5
        },
        {
          "id": "frozen-5",
          "no": 5,
          "name": "Frozen Kachori (10)",
          "price": 6.5
        },
        {
          "id": "frozen-6",
          "no": 6,
          "name": "Frozen Mini Spring Rolls (15)",
          "price": 4
        },
        {
          "id": "frozen-7",
          "no": 7,
          "name": "Shrikhand (Medium)",
          "price": 4
        },
        {
          "id": "frozen-8",
          "no": 8,
          "name": "Shrikhand (Large)",
          "price": 5
        },
        {
          "id": "frozen-9",
          "no": 9,
          "name": "Chutney (Medium)",
          "price": 4
        },
        {
          "id": "frozen-10",
          "no": 10,
          "name": "Chutney (Large)",
          "price": 5
        },
        {
          "id": "frozen-11",
          "no": 11,
          "name": "Pickle (Medium)",
          "price": 4.5
        },
        {
          "id": "frozen-12",
          "no": 12,
          "name": "Pickle (Large)",
          "price": 6
        }
      ]
    }
  ],
  "choiceLists": {
    "roti": [
      "Roti",
      "Thepla",
      "Puri",
      "Plain Paratha"
    ],
    "curry": [
      "Mixed Vegetable",
      "Aloo (Potato)",
      "Chana (Chickpea)",
      "Bhinda (Okra)",
      "Ringan (Aubergine)",
      "Val (Beans)"
    ],
    "rice": [
      "Rice",
      "Khichadi"
    ],
    "dal": [
      "Dal",
      "Kadhi"
    ],
    "softdrink": [
      "Coke",
      "Tango",
      "7up"
    ],
    "icecream": [
      "Vanilla",
      "Strawberry",
      "Chocolate"
    ]
  }
};
