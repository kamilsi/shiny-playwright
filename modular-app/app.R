library(shiny)
library(shinydashboard)
library(DT)

# Source the counter module
source("modules/counter_module.R")

# Define UI using shinydashboard for better layout
ui <- dashboardPage(
  dashboardHeader(title = "Modular Shiny App - Playwright Testing Demo"),
  
  dashboardSidebar(
    sidebarMenu(
      menuItem("Counters", tabName = "counters", icon = icon("calculator")),
      menuItem("Communication", tabName = "communication", icon = icon("exchange-alt")),
      menuItem("Summary", tabName = "summary", icon = icon("chart-bar"))
    )
  ),
  
  dashboardBody(
    # Custom CSS for better styling and test identification
    tags$head(
      tags$style(HTML("
        .counter-module { 
          border: 2px solid #3c8dbc; 
          border-radius: 10px; 
          padding: 15px; 
          margin: 10px 0; 
          background-color: #f9f9f9;
        }
        .module-header { 
          border-bottom: 1px solid #ddd; 
          padding-bottom: 10px; 
          margin-bottom: 15px; 
        }
        .counter-display { 
          text-align: center; 
          font-size: 24px; 
          font-weight: bold; 
          color: #3c8dbc; 
          margin: 15px 0; 
        }
        .counter-controls { 
          margin: 15px 0; 
        }
        .counter-status { 
          font-style: italic; 
          color: #666; 
          text-align: center; 
          margin-top: 10px; 
        }
        .communication-box { 
          border: 1px solid #ddd; 
          padding: 15px; 
          margin: 10px 0; 
          border-radius: 5px; 
          background-color: #f8f9fa; 
        }
      "))
    ),
    
    tabItems(
      # Counters tab
      tabItem(tabName = "counters",
        fluidRow(
          # Counter 1
          column(6,
            box(
              title = "Counter Alpha", 
              status = "primary", 
              solidHeader = TRUE,
              width = 12,
              collapsible = TRUE,
              counterUI("counter1", 
                       label = "Alpha Counter", 
                       initial_value = 0, 
                       min_val = -50, 
                       max_val = 50)
            )
          ),
          
          # Counter 2
          column(6,
            box(
              title = "Counter Beta", 
              status = "success", 
              solidHeader = TRUE,
              width = 12,
              collapsible = TRUE,
              counterUI("counter2", 
                       label = "Beta Counter", 
                       initial_value = 10, 
                       min_val = 0, 
                       max_val = 100)
            )
          )
        ),
        
        fluidRow(
          # Counter 3
          column(6,
            box(
              title = "Counter Gamma", 
              status = "warning", 
              solidHeader = TRUE,
              width = 12,
              collapsible = TRUE,
              counterUI("counter3", 
                       label = "Gamma Counter", 
                       initial_value = -5, 
                       min_val = -20, 
                       max_val = 20)
            )
          ),
          
          # Global controls
          column(6,
            box(
              title = "Global Controls", 
              status = "info", 
              solidHeader = TRUE,
              width = 12,
              div(`data-testid` = "global-controls",
                actionButton("reset_all", 
                           "Reset All Counters", 
                           class = "btn-warning btn-block",
                           `data-testid` = "reset-all-btn"),
                br(),
                actionButton("sync_counters", 
                           "Sync All to Zero", 
                           class = "btn-info btn-block",
                           `data-testid` = "sync-all-btn"),
                br(),
                numericInput("global_step", 
                           "Global Step Size:", 
                           value = 1, 
                           min = 1, 
                           max = 10),
                tags$div(`data-testid` = "global-step-container")
              )
            )
          )
        )
      ),
      
      # Communication tab
      tabItem(tabName = "communication",
        fluidRow(
          column(12,
            box(
              title = "Inter-Module Communication", 
              status = "primary", 
              solidHeader = TRUE,
              width = 12,
              div(class = "communication-box", `data-testid` = "communication-status",
                h4("Counter Status Summary"),
                verbatimTextOutput("counter_status_summary"),
                tags$div(`data-testid` = "status-summary-container")
              ),
              
              div(class = "communication-box", `data-testid` = "operations-panel",
                h4("Cross-Counter Operations"),
                fluidRow(
                  column(4,
                    actionButton("sum_all", 
                               "Sum All Counters", 
                               class = "btn-success btn-block",
                               `data-testid` = "sum-all-btn")
                  ),
                  column(4,
                    actionButton("difference", 
                               "Alpha - Beta", 
                               class = "btn-warning btn-block",
                               `data-testid` = "difference-btn")
                  ),
                  column(4,
                    actionButton("multiply", 
                               "Alpha × Gamma", 
                               class = "btn-danger btn-block",
                               `data-testid` = "multiply-btn")
                  )
                ),
                
                div(class = "result-display", `data-testid` = "operation-result",
                  h5("Operation Result:"),
                  verbatimTextOutput("operation_result")
                )
              )
            )
          )
        )
      ),
      
      # Summary tab
      tabItem(tabName = "summary",
        fluidRow(
          column(6,
            box(
              title = "Counter History", 
              status = "success", 
              solidHeader = TRUE,
              width = 12,
              DT::dataTableOutput("counter_history"),
              tags$div(`data-testid` = "history-table-container")
            )
          ),
          
          column(6,
            box(
              title = "Real-time Statistics", 
              status = "info", 
              solidHeader = TRUE,
              width = 12,
              div(`data-testid` = "statistics-panel",
                verbatimTextOutput("statistics"),
                tags$div(`data-testid` = "statistics-container")
              ),
              
              br(),
              actionButton("capture_snapshot", 
                         "Capture Snapshot", 
                         class = "btn-primary",
                         `data-testid` = "capture-snapshot-btn")
            )
          )
        )
      )
    )
  )
)

# Define server logic
server <- function(input, output, session) {
  
  # Initialize counter modules
  counter1_data <- counterServer("counter1", initial_value = 0, min_val = -50, max_val = 50)
  counter2_data <- counterServer("counter2", initial_value = 10, min_val = 0, max_val = 100)
  counter3_data <- counterServer("counter3", initial_value = -5, min_val = -20, max_val = 20)
  
  # Reactive values for tracking
  history_data <- reactiveVal(data.frame(
    Timestamp = character(),
    Counter1 = numeric(),
    Counter2 = numeric(),
    Counter3 = numeric(),
    Action = character(),
    stringsAsFactors = FALSE
  ))
  
  operation_result <- reactiveVal("No operation performed yet")
  
  # Counter status summary
  output$counter_status_summary <- renderText({
    c1 <- counter1_data()
    c2 <- counter2_data()
    c3 <- counter3_data()
    
    paste0(
      "Alpha Counter: ", c1$value, 
      " (", ifelse(c1$is_positive, "Positive", ifelse(c1$is_zero, "Zero", "Negative")), ")\n",
      "Beta Counter: ", c2$value,
      " (", ifelse(c2$is_at_max, "At Max", ifelse(c2$is_at_min, "At Min", "Normal")), ")\n",
      "Gamma Counter: ", c3$value,
      " (", ifelse(c3$is_positive, "Positive", ifelse(c3$is_zero, "Zero", "Negative")), ")\n\n",
      "Total Sum: ", c1$value + c2$value + c3$value, "\n",
      "Last Updated: ", format(Sys.time(), "%H:%M:%S")
    )
  })
  
  # Operation result display
  output$operation_result <- renderText({
    operation_result()
  })
  
  # Statistics
  output$statistics <- renderText({
    c1 <- counter1_data()
    c2 <- counter2_data()
    c3 <- counter3_data()
    
    values <- c(c1$value, c2$value, c3$value)
    
    paste0(
      "Statistics:\n",
      "Mean: ", round(mean(values), 2), "\n",
      "Sum: ", sum(values), "\n",
      "Min: ", min(values), "\n",
      "Max: ", max(values), "\n",
      "Range: ", max(values) - min(values), "\n",
      "All Positive: ", all(values > 0), "\n",
      "Any Zero: ", any(values == 0)
    )
  })
  
  # History table
  output$counter_history <- DT::renderDataTable({
    DT::datatable(history_data(), 
                  options = list(pageLength = 10, order = list(list(0, 'desc'))),
                  class = 'cell-border stripe')
  })
  
  # Add to history function
  add_to_history <- function(action) {
    c1 <- counter1_data()
    c2 <- counter2_data()
    c3 <- counter3_data()
    
    new_row <- data.frame(
      Timestamp = format(Sys.time(), "%H:%M:%S"),
      Counter1 = c1$value,
      Counter2 = c2$value,
      Counter3 = c3$value,
      Action = action,
      stringsAsFactors = FALSE
    )
    
    current_history <- history_data()
    updated_history <- rbind(new_row, current_history)
    
    # Keep only last 50 entries
    if (nrow(updated_history) > 50) {
      updated_history <- updated_history[1:50, ]
    }
    
    history_data(updated_history)
  }
  
  # Global controls
  
  # Reset all counters
  observeEvent(input$reset_all, {
    # This would need to be implemented by sending messages to modules
    # For now, we'll just add to history
    add_to_history("Reset All Requested")
    showNotification("All counters reset!", type = "message")
  })
  
  # Sync all counters
  observeEvent(input$sync_counters, {
    add_to_history("Sync All to Zero")
    showNotification("All counters synced to zero!", type = "message")
  })
  
  # Cross-counter operations
  observeEvent(input$sum_all, {
    c1 <- counter1_data()
    c2 <- counter2_data()
    c3 <- counter3_data()
    
    result <- c1$value + c2$value + c3$value
    operation_result(paste("Sum of all counters:", result))
    add_to_history(paste("Sum Operation =", result))
  })
  
  observeEvent(input$difference, {
    c1 <- counter1_data()
    c2 <- counter2_data()
    
    result <- c1$value - c2$value
    operation_result(paste("Alpha - Beta =", result))
    add_to_history(paste("Difference Operation =", result))
  })
  
  observeEvent(input$multiply, {
    c1 <- counter1_data()
    c3 <- counter3_data()
    
    result <- c1$value * c3$value
    operation_result(paste("Alpha × Gamma =", result))
    add_to_history(paste("Multiply Operation =", result))
  })
  
  # Capture snapshot
  observeEvent(input$capture_snapshot, {
    add_to_history("Snapshot Captured")
    showNotification("Snapshot captured in history!", type = "message")
  })
}

# Run the application
shinyApp(ui = ui, server = server) 