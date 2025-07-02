library(shiny)
library(DT)
library(plotly)

# Define UI
ui <- fluidPage(
  titlePanel("Simple Shiny App - Playwright Testing Demo"),
  
  # Add some custom CSS for better styling and test identification
  tags$head(
    tags$style(HTML("
      .content-wrapper { margin: 20px; }
      .test-section { border: 1px solid #ddd; padding: 15px; margin: 10px 0; border-radius: 5px; }
      .result-box { background-color: #f8f9fa; padding: 10px; border-radius: 3px; margin-top: 10px; }
    "))
  ),
  
  div(class = "content-wrapper",
    # Input Section
    div(class = "test-section",
      h3("Input Controls", `data-testid` = "inputs-header"),
      
      fluidRow(
        column(4,
          textInput("text_input", 
                   "Text Input:", 
                   value = "Hello World",
                   placeholder = "Enter some text..."),
          tags$div(`data-testid` = "text-input-container")
        ),
        
        column(4,
          numericInput("numeric_input", 
                      "Numeric Input:", 
                      value = 42, 
                      min = 0, 
                      max = 100,
                      step = 1),
          tags$div(`data-testid` = "numeric-input-container")
        ),
        
        column(4,
          selectInput("select_input", 
                     "Select Input:",
                     choices = list(
                       "Option 1" = "opt1",
                       "Option 2" = "opt2", 
                       "Option 3" = "opt3"
                     ),
                     selected = "opt1"),
          tags$div(`data-testid` = "select-input-container")
        )
      ),
      
      fluidRow(
        column(6,
          sliderInput("slider_input",
                     "Slider Input:",
                     min = 0,
                     max = 100,
                     value = 50,
                     step = 5),
          tags$div(`data-testid` = "slider-input-container")
        ),
        
        column(6,
          checkboxGroupInput("checkbox_input",
                           "Checkbox Group:",
                           choices = list(
                             "Choice A" = "a",
                             "Choice B" = "b",
                             "Choice C" = "c"
                           ),
                           selected = "a"),
          tags$div(`data-testid` = "checkbox-input-container")
        )
      ),
      
      br(),
      actionButton("submit_btn", 
                   "Submit", 
                   class = "btn-primary",
                   `data-testid` = "submit-button"),
      
      actionButton("reset_btn", 
                   "Reset", 
                   class = "btn-secondary",
                   `data-testid` = "reset-button")
    ),
    
    # Output Section
    div(class = "test-section",
      h3("Outputs", `data-testid` = "outputs-header"),
      
      # Text outputs
      div(class = "result-box",
        h4("Form Summary", `data-testid` = "summary-header"),
        verbatimTextOutput("form_summary", placeholder = TRUE),
        tags$div(`data-testid` = "form-summary-container")
      ),
      
      # Plot output
      div(class = "result-box",
        h4("Interactive Plot", `data-testid` = "plot-header"),
        plotlyOutput("interactive_plot", height = "300px"),
        tags$div(`data-testid` = "plot-container")
      ),
      
      # Data table output
      div(class = "result-box",
        h4("Data Table", `data-testid` = "table-header"),
        DT::dataTableOutput("data_table"),
        tags$div(`data-testid` = "table-container")
      )
    ),
    
    # Status section for testing
    div(class = "test-section",
      h3("Status Information", `data-testid` = "status-header"),
      div(id = "status-display", 
          class = "result-box",
          `data-testid` = "status-display",
          "Ready for input...")
    )
  )
)

# Define server logic
server <- function(input, output, session) {
  
  # Reactive values for form data
  form_data <- reactive({
    list(
      text = input$text_input,
      numeric = input$numeric_input,
      select = input$select_input,
      slider = input$slider_input,
      checkbox = input$checkbox_input,
      timestamp = Sys.time()
    )
  })
  
  # Form summary output
  output$form_summary <- renderText({
    data <- form_data()
    paste0(
      "Text: ", data$text, "\n",
      "Number: ", data$numeric, "\n",
      "Selection: ", data$select, "\n",
      "Slider: ", data$slider, "\n",
      "Checkboxes: ", paste(data$checkbox, collapse = ", "), "\n",
      "Last updated: ", format(data$timestamp, "%H:%M:%S")
    )
  })
  
  # Interactive plot
  output$interactive_plot <- renderPlotly({
    data <- form_data()
    
    # Create sample data based on inputs
    x <- 1:data$numeric
    y <- x * data$slider / 50 + rnorm(length(x), 0, 2)
    
    p <- plot_ly(x = x, y = y, type = 'scatter', mode = 'lines+markers',
                 name = paste("Series:", data$select)) %>%
      layout(
        title = paste("Plot for:", data$text),
        xaxis = list(title = "X Values"),
        yaxis = list(title = "Y Values")
      )
    
    p
  })
  
  # Data table
  output$data_table <- DT::renderDataTable({
    data <- form_data()
    
    # Generate sample data
    n_rows <- max(5, min(20, data$numeric))
    checkbox_values <- if(length(data$checkbox) > 0) data$checkbox else c("a")
    
    df <- data.frame(
      ID = 1:n_rows,
      Category = sample(c("A", "B", "C"), n_rows, replace = TRUE),
      Value = round(runif(n_rows, 1, 100) * data$slider / 50, 2),
      Selected = sample(checkbox_values, n_rows, replace = TRUE),
      stringsAsFactors = FALSE
    )
    
    DT::datatable(df, 
                  options = list(pageLength = 10, searching = TRUE),
                  class = 'cell-border stripe')
  })
  
  # Submit button observer
  observeEvent(input$submit_btn, {
    showNotification("Form submitted successfully!", type = "message")
    
    # Update status
    updateTextInput(session, "status-display", 
                   value = paste("Form submitted at", Sys.time()))
  })
  
  # Reset button observer
  observeEvent(input$reset_btn, {
    updateTextInput(session, "text_input", value = "Hello World")
    updateNumericInput(session, "numeric_input", value = 42)
    updateSelectInput(session, "select_input", selected = "opt1")
    updateSliderInput(session, "slider_input", value = 50)
    updateCheckboxGroupInput(session, "checkbox_input", selected = "a")
    
    showNotification("Form reset to defaults", type = "warning")
  })
  
  # Real-time status updates
  observe({
    session$sendCustomMessage("updateStatus", 
                             paste("Inputs updated at", format(Sys.time(), "%H:%M:%S")))
  })
}

# Run the application
shinyApp(ui = ui, server = server) 