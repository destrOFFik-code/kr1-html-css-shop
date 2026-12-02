package main

import (
	"bufio"
	_ "embed"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"strconv"
	"strings"
)

//go:embed catalog.json
var catalogJSON []byte

type product struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Price int    `json:"price"`
}

type line struct {
	name     string
	quantity int
	subtotal int
}

func calculateOrder(catalog []product, items []string) ([]line, int, error) {
	if len(items) == 0 {
		return nil, 0, fmt.Errorf("укажите позиции, например: order ethiopia:2 dripper:1")
	}

	products := make(map[string]product, len(catalog))
	for _, item := range catalog {
		products[item.ID] = item
	}

	quantities := make(map[string]int, len(items))
	for _, item := range items {
		id, number, found := strings.Cut(item, ":")
		quantity, err := strconv.Atoi(number)
		_, exists := products[id]
		if !found || !exists || err != nil || quantity < 1 || quantity > 99 || quantities[id]+quantity > 99 {
			return nil, 0, fmt.Errorf("некорректная позиция %q. Укажите код товара и количество от 1 до 99", item)
		}
		quantities[id] += quantity
	}

	lines := make([]line, 0, len(quantities))
	total := 0
	for _, item := range catalog {
		quantity := quantities[item.ID]
		if quantity == 0 {
			continue
		}
		subtotal := quantity * item.Price
		lines = append(lines, line{name: item.Name, quantity: quantity, subtotal: subtotal})
		total += subtotal
	}
	return lines, total, nil
}

func main() {
	var catalog []product
	if err := json.Unmarshal(catalogJSON, &catalog); err != nil {
		log.Fatal(err)
	}

	fmt.Println("Пролив — калькулятор стоимости заказа")
	fmt.Println("Команды: catalog, order ethiopia:2 dripper:1, exit")
	input := bufio.NewScanner(os.Stdin)
	for input.Scan() {
		fields := strings.Fields(input.Text())
		if len(fields) == 0 {
			continue
		}

		switch fields[0] {
		case "catalog":
			for _, item := range catalog {
				fmt.Printf("%s — %s, %d руб.\n", item.ID, item.Name, item.Price)
			}
		case "order":
			lines, total, err := calculateOrder(catalog, fields[1:])
			if err != nil {
				fmt.Println(err)
				continue
			}
			for _, item := range lines {
				fmt.Printf("%s × %d — %d руб.\n", item.name, item.quantity, item.subtotal)
			}
			fmt.Printf("Итого: %d руб.\n", total)
		case "exit":
			return
		default:
			fmt.Println("Доступные команды: catalog, order, exit")
		}
	}
	if err := input.Err(); err != nil {
		log.Fatal(err)
	}
}
